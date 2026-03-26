<?php
// backend/shifts/deleteShift.php
// ─── Quick Shift – Employer Deletes a Shift ──────────────────

function deleteShift() {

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
        echo json_encode(["message" => "Only employers can delete shifts."]);
        exit();
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
        http_response_code(405);
        echo json_encode(["message" => "Method not allowed"]);
        exit();
    }

    // ── Validate shift_id ─────────────────────────────────────
    $shiftId = isset($_GET['shift_id']) ? (int) $_GET['shift_id'] : 0;
    if ($shiftId <= 0) {
        http_response_code(400);
        echo json_encode(["message" => "shift_id is required."]);
        exit();
    }

    $employerId = (int) $_SESSION['userID'];

    try {
        $db = getConnection();

        // ── Confirm shift belongs to this employer ────────────
        $check = $db->prepare("
            SELECT shift_id, status FROM qs_shifts
            WHERE shift_id    = :shift_id
              AND employer_id = :employer_id
            LIMIT 1
        ");
        $check->execute([
            'shift_id'    => $shiftId,
            'employer_id' => $employerId,
        ]);
        $shift = $check->fetch();

        if (!$shift) {
            http_response_code(403);
            echo json_encode(["message" => "Shift not found or you do not have permission to delete it."]);
            exit();
        }

        // ── Notify students whose requests will be affected ───
        // Fetch all students with pending/accepted requests for this shift
        $studentsStmt = $db->prepare("
            SELECT r.student_id, s.date, s.start_time, s.location
            FROM qs_requests r
            JOIN qs_shifts s ON r.shift_id = s.shift_id
            WHERE r.shift_id = :shift_id
              AND r.status IN ('pending', 'accepted')
        ");
        $studentsStmt->execute(['shift_id' => $shiftId]);
        $affectedStudents = $studentsStmt->fetchAll();

        // ── Insert cancellation notification for each student ─
        $notifStmt = $db->prepare("
            INSERT INTO qs_notifications
                (user_id, type, message, detail)
            VALUES
                (:user_id, 'cancelled',
                 :message, :detail)
        ");
        foreach ($affectedStudents as $student) {
            $dateLabel = date("D, j M Y", strtotime($student['date']));
            $notifStmt->execute([
                'user_id' => $student['student_id'],
                'message' => "A shift you were assigned to on {$dateLabel} has been cancelled.",
                'detail'  => "{$student['start_time']} at {$student['location']}",
            ]);
        }

        // ── Delete the shift (cascades to qs_requests) ────────
        $delete = $db->prepare("
            DELETE FROM qs_shifts
            WHERE shift_id    = :shift_id
              AND employer_id = :employer_id
        ");
        $delete->execute([
            'shift_id'    => $shiftId,
            'employer_id' => $employerId,
        ]);

        echo json_encode([
            "message"            => "Shift deleted successfully.",
            "students_notified"  => count($affectedStudents),
        ]);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}