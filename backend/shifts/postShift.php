<?php
// backend/shifts/postShift.php
// ─── Quick Shift – Employer Posts a New Shift ────────────────

function postShift() {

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
        echo json_encode(["message" => "Only employers can post shifts."]);
        exit();
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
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

    // ── Read and validate fields ──────────────────────────────
    $date       = isset($input['date'])        ? trim($input['date'])       : '';
    $startTime  = isset($input['start_time'])  ? trim($input['start_time']) : '';
    $endTime    = isset($input['end_time'])    ? trim($input['end_time'])   : '';
    $location   = isset($input['location'])    ? trim($input['location'])   : '';
    $position   = isset($input['position'])    ? trim($input['position'])   : '';
    $notes      = isset($input['notes'])       ? trim($input['notes'])      : null;
    $studentIds = isset($input['student_ids']) && is_array($input['student_ids'])
                    ? $input['student_ids']
                    : [];

    if ($date === '' || $startTime === '' || $endTime === '') {
        http_response_code(400);
        echo json_encode(["message" => "Date, start time and end time are required."]);
        exit();
    }

    if (empty($studentIds)) {
        http_response_code(400);
        echo json_encode(["message" => "At least one student must be selected."]);
        exit();
    }

    // ── Validate date format ──────────────────────────────────
    $parsedDate = DateTime::createFromFormat('Y-m-d', $date);
    if (!$parsedDate) {
        http_response_code(400);
        echo json_encode(["message" => "Invalid date format. Use YYYY-MM-DD."]);
        exit();
    }

    // ── Prevent posting shifts in the past ────────────────────
    $today = new DateTime();
    $today->setTime(0, 0, 0);
    if ($parsedDate < $today) {
        http_response_code(400);
        echo json_encode(["message" => "Cannot post a shift in the past."]);
        exit();
    }

    $employerId = (int) $_SESSION['userID'];
    $dateLabel  = date("D, j M Y", strtotime($date));

    try {
        $db = getConnection();

        // ── Insert one shift per selected student ─────────────
        $insertShift = $db->prepare("
            INSERT INTO qs_shifts
                (employer_id, date, start_time, end_time,
                 location, position, notes, status)
            VALUES
                (:employer_id, :date, :start_time, :end_time,
                 :location, :position, :notes, 'open')
        ");

        // ── Prepare notification statement ────────────────────
        $notifStmt = $db->prepare("
            INSERT INTO qs_notifications
                (user_id, type, message, detail)
            VALUES
                (:user_id, 'shift_assigned', :message, :detail)
        ");

        $shiftIds = [];

        foreach ($studentIds as $studentId) {
            $studentId = (int) $studentId;

            // Insert the shift
            $insertShift->execute([
                'employer_id' => $employerId,
                'date'        => $date,
                'start_time'  => $startTime,
                'end_time'    => $endTime,
                'location'    => $location ?: null,
                'position'    => $position ?: null,
                'notes'       => $notes    ?: null,
            ]);

            $shiftId    = (int) $db->lastInsertId();
            $shiftIds[] = $shiftId;

            // ── Auto-create an accepted request ──────────────
            // So the student sees the shift in their calendar
            $db->prepare("
                INSERT INTO qs_requests
                    (student_id, shift_id, date, time_slot, status)
                VALUES
                    (:student_id, :shift_id, :date, :time_slot, 'accepted')
            ")->execute([
                'student_id' => $studentId,
                'shift_id'   => $shiftId,
                'date'       => $date,
                'time_slot'  => "$startTime – $endTime",
            ]);

            // ── Mark shift as filled ──────────────────────────
            $db->prepare("
                UPDATE qs_shifts SET status = 'filled'
                WHERE shift_id = :shift_id
            ")->execute(['shift_id' => $shiftId]);

            // ── Notify the student ────────────────────────────
            $notifStmt->execute([
                'user_id' => $studentId,
                'message' => "A new shift has been assigned to you for {$dateLabel}.",
                'detail'  => "{$startTime} – {$endTime}" . ($location ? " at {$location}" : ""),
            ]);
        }

        http_response_code(201);
        echo json_encode([
            "message"           => "Shift(s) posted successfully.",
            "shifts_created"    => count($shiftIds),
            "students_notified" => count($studentIds),
        ]);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}