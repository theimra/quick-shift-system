<?php
// backend/shifts/editShift.php
// ─── Quick Shift – Employer Edits an Existing Shift ──────────

function editShift() {

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    // ── Auth check ────────────────────────────────────────────
    if (empty($_SESSION['userID'])) {
        http_response_code(401);
        echo json_encode(["message" => "Unauthorized. Please log in."]);
        exit();
    }

    // ── Employer only ─────────────────────────────────────────
    if ($_SESSION['role'] !== 'employer') {
        http_response_code(403);
        echo json_encode(["message" => "Only employers can edit shifts."]);
        exit();
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'PATCH') {
        http_response_code(405);
        echo json_encode(["message" => "Method not allowed"]);
        exit();
    }

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(["message" => "Invalid JSON body."]);
        exit();
    }

    // ── Validate shift_id ─────────────────────────────────────
    $shiftId = isset($input['shift_id']) ? (int) $input['shift_id'] : 0;
    if ($shiftId <= 0) {
        http_response_code(400);
        echo json_encode(["message" => "shift_id is required."]);
        exit();
    }

    // ── Read fields ───────────────────────────────────────────
    $date      = isset($input['date'])       ? trim($input['date'])       : '';
    $startTime = isset($input['start_time']) ? trim($input['start_time']) : '';
    $endTime   = isset($input['end_time'])   ? trim($input['end_time'])   : '';
    $location  = isset($input['location'])   ? trim($input['location'])   : '';
    $position  = isset($input['position'])   ? trim($input['position'])   : '';
    $notes     = isset($input['notes'])      ? trim($input['notes'])      : null;

    if ($date === '' || $startTime === '' || $endTime === '') {
        http_response_code(400);
        echo json_encode(["message" => "Date, start time and end time are required."]);
        exit();
    }

    // ── Validate date format ──────────────────────────────────
    $parsedDate = DateTime::createFromFormat('Y-m-d', $date);
    if (!$parsedDate) {
        http_response_code(400);
        echo json_encode(["message" => "Invalid date format. Use YYYY-MM-DD."]);
        exit();
    }

    $employerId = (int) $_SESSION['userID'];

    try {
        $db = getConnection();

        // ── Confirm shift belongs to this employer ────────────
        $check = $db->prepare("
            SELECT shift_id FROM qs_shifts
            WHERE shift_id    = :shift_id
              AND employer_id = :employer_id
            LIMIT 1
        ");
        $check->execute([
            'shift_id'    => $shiftId,
            'employer_id' => $employerId,
        ]);

        if (!$check->fetch()) {
            http_response_code(403);
            echo json_encode(["message" => "Shift not found or you do not have permission to edit it."]);
            exit();
        }

        // ── Update shift ──────────────────────────────────────
        $stmt = $db->prepare("
            UPDATE qs_shifts SET
                date       = :date,
                start_time = :start_time,
                end_time   = :end_time,
                location   = :location,
                position   = :position,
                notes      = :notes
            WHERE shift_id    = :shift_id
              AND employer_id = :employer_id
        ");
        $stmt->execute([
            'date'        => $date,
            'start_time'  => $startTime,
            'end_time'    => $endTime,
            'location'    => $location ?: null,
            'position'    => $position ?: null,
            'notes'       => $notes    ?: null,
            'shift_id'    => $shiftId,
            'employer_id' => $employerId,
        ]);

        // ── FIX: Notify affected students ─────────────────────
        // Fetch all students with pending or accepted requests for this shift
        $studentsStmt = $db->prepare("
            SELECT r.student_id
            FROM qs_requests r
            WHERE r.shift_id = :shift_id
              AND r.status IN ('pending', 'accepted')
        ");
        $studentsStmt->execute(['shift_id' => $shiftId]);
        $affectedStudents = $studentsStmt->fetchAll();

        // ── Insert update notification for each student ───────
        $notifStmt = $db->prepare("
            INSERT INTO qs_notifications
                (user_id, type, message, detail)
            VALUES
                (:user_id, 'shift_assigned',
                 :message, :detail)
        ");

        $dateLabel = date("D, j M Y", strtotime($date));

        foreach ($affectedStudents as $student) {
            $notifStmt->execute([
                'user_id' => $student['student_id'],
                'message' => "A shift you are assigned to on {$dateLabel} has been updated.",
                'detail'  => "{$startTime} – {$endTime}" . ($location ? " at {$location}" : ""),
            ]);
        }

        echo json_encode([
            "message"            => "Shift updated successfully.",
            "students_notified"  => count($affectedStudents),
        ]);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}