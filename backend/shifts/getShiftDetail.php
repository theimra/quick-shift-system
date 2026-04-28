<?php
// backend/shifts/getShiftDetail.php
// ─── Quick Shift – Get Single Shift Detail ───────────────────

function getShiftDetail() {

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    // ── Auth check ────────────────────────────────────────────
    if (empty($_SESSION['userID'])) {
        http_response_code(401);
        echo json_encode(["message" => "Unauthorized. Please log in."]);
        exit();
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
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

    $userId = (int) $_SESSION['userID'];
    $role   = $_SESSION['role'] ?? 'student';

    try {
        $db = getConnection();

        // ── Fetch shift with employer info ────────────────────
        $stmt = $db->prepare("
            SELECT
                s.shift_id,
                s.date,
                s.start_time,
                s.end_time,
                s.location,
                s.position,
                s.notes,
                s.status        AS shift_status,
                u.name          AS employer_name,
                u.business_name,
                u.phone         AS employer_phone,
                u.email         AS employer_email
            FROM qs_shifts s
            JOIN qs_users u ON s.employer_id = u.user_id
            WHERE s.shift_id = :shift_id
            LIMIT 1
        ");
        $stmt->execute(['shift_id' => $shiftId]);
        $shift = $stmt->fetch();

        if (!$shift) {
            http_response_code(404);
            echo json_encode(["message" => "Shift not found."]);
            exit();
        }

        // ── For students: include their request status ────────
        if ($role === 'student') {
            $reqStmt = $db->prepare("
                SELECT request_id, status, time_slot, note
                FROM qs_requests
                WHERE shift_id  = :shift_id
                  AND student_id = :student_id
                LIMIT 1
            ");
            $reqStmt->execute([
                'shift_id'   => $shiftId,
                'student_id' => $userId,
            ]);
            $request = $reqStmt->fetch();

            $shift['request_id']     = $request ? (int) $request['request_id'] : null;
            $shift['request_status'] = $request ? $request['status']            : null;
            $shift['time_slot']      = $request ? $request['time_slot']         : null;
            $shift['note']           = $request ? $request['note']              : null;
        }

        // ── For employers: include all requests for this shift ─
        if ($role === 'employer') {
            $reqStmt = $db->prepare("
                SELECT
                    r.request_id,
                    r.status,
                    r.time_slot,
                    r.note,
                    r.created_at,
                    u.name       AS student_name,
                    u.email      AS student_email,
                    u.student_id
                FROM qs_requests r
                JOIN qs_users u ON r.student_id = u.user_id
                WHERE r.shift_id = :shift_id
                ORDER BY r.created_at ASC
            ");
            $reqStmt->execute(['shift_id' => $shiftId]);
            $shift['requests'] = $reqStmt->fetchAll();
        }

        // ── Cast types ────────────────────────────────────────
        $shift['shift_id'] = (int) $shift['shift_id'];

        echo json_encode($shift);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}