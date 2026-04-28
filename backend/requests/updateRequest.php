<?php
// backend/requests/updateRequest.php
// ─── Quick Shift – Accept or Deny a Shift Request ────────────

function updateRequest() {

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    if (empty($_SESSION['userID'])) {
        http_response_code(401);
        echo json_encode(["message" => "Unauthorized. Please log in."]);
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

    $status    = isset($input['status'])     ? trim($input['status'])     : '';
    $shiftId   = isset($input['shift_id'])   ? (int) $input['shift_id']   : 0;
    $requestId = isset($input['request_id']) ? (int) $input['request_id'] : 0;

    $validStatuses = ['pending', 'accepted', 'denied'];
    if (!in_array($status, $validStatuses)) {
        http_response_code(400);
        echo json_encode(["message" => "Invalid status."]);
        exit();
    }

    $userId = (int) $_SESSION['userID'];
    $role   = $_SESSION['role'] ?? '';

    try {
        $db = getConnection();

        // ── Find the request ──────────────────────────────────
        if ($requestId > 0) {
            $findStmt = $db->prepare("
                SELECT r.request_id, r.student_id, r.shift_id,
                       r.date, r.time_slot, r.note, r.status
                FROM qs_requests r
                WHERE r.request_id = :request_id
                LIMIT 1
            ");
            $findStmt->execute(['request_id' => $requestId]);
        } else {
            // Student updating via shift_id (deny/undo from Home.jsx)
            $findStmt = $db->prepare("
                SELECT r.request_id, r.student_id, r.shift_id,
                       r.date, r.time_slot, r.note, r.status
                FROM qs_requests r
                WHERE r.shift_id   = :shift_id
                  AND r.student_id = :student_id
                LIMIT 1
            ");
            $findStmt->execute([
                'shift_id'   => $shiftId,
                'student_id' => $userId,
            ]);
        }

        $request = $findStmt->fetch();

        if (!$request) {
            http_response_code(404);
            echo json_encode(["message" => "Request not found."]);
            exit();
        }

        // ── Update request status ─────────────────────────────
        $db->prepare("
            UPDATE qs_requests
            SET status = :status
            WHERE request_id = :request_id
        ")->execute([
            'status'     => $status,
            'request_id' => $request['request_id'],
        ]);

        // ─────────────────────────────────────────────────────
        // EMPLOYER: ACCEPT
        // Must guarantee a qs_shifts row exists so both student
        // and employer calendars show the dot via getShifts.
        // ─────────────────────────────────────────────────────
        if ($role === 'employer' && $status === 'accepted') {

            if (!empty($request['shift_id'])) {
                // Shift row already exists — mark it filled + assign student
                $db->prepare("
                    UPDATE qs_shifts
                    SET status     = 'filled',
                        student_id = :student_id
                    WHERE shift_id = :shift_id
                ")->execute([
                    'student_id' => $request['student_id'],
                    'shift_id'   => $request['shift_id'],
                ]);

            } else {
                // ── Free student request: shift_id is NULL ────
                // Parse start/end from time_slot e.g. "8:00 AM – 12:00 PM"
                $timeSlot  = trim($request['time_slot'] ?? '');
                // Support en-dash (–) and hyphen (-)
                if (mb_strpos($timeSlot, '–') !== false) {
                    $parts = array_map('trim', explode('–', $timeSlot));
                } else {
                    $parts = array_map('trim', explode('-', $timeSlot));
                }
                $startTime = $parts[0] ?? $timeSlot;
                $endTime   = isset($parts[1]) ? $parts[1] : $timeSlot;

                // Use employer's business_name as location
                $empRow = $db->prepare("
                    SELECT business_name FROM qs_users
                    WHERE user_id = :employer_id LIMIT 1
                ");
                $empRow->execute(['employer_id' => $userId]);
                $emp      = $empRow->fetch();
                $location = $emp['business_name'] ?? '';

                // Insert shift — identical columns to postShift.php
                $ins = $db->prepare("
                    INSERT INTO qs_shifts
                        (employer_id, student_id, date,
                         start_time,  end_time,   location,
                         status,      created_at)
                    VALUES
                        (:employer_id, :student_id, :date,
                         :start_time,  :end_time,   :location,
                         'filled',     NOW())
                ");
                $ins->execute([
                    'employer_id' => $userId,
                    'student_id'  => $request['student_id'],
                    'date'        => $request['date'],
                    'start_time'  => $startTime,
                    'end_time'    => $endTime,
                    'location'    => $location,
                ]);

                $newShiftId = (int) $db->lastInsertId();

                // Link shift back to the request — this is the key step.
                // Once shift_id is set, getShifts JOIN finds the student
                // and both calendars show the dot.
                $db->prepare("
                    UPDATE qs_requests
                    SET shift_id = :shift_id
                    WHERE request_id = :request_id
                ")->execute([
                    'shift_id'   => $newShiftId,
                    'request_id' => $request['request_id'],
                ]);

                $request['shift_id'] = $newShiftId;
            }
        }

        // ─────────────────────────────────────────────────────
        // EMPLOYER: DENY — cancel linked shift if one exists
        // ─────────────────────────────────────────────────────
        if ($role === 'employer' && $status === 'denied'
            && !empty($request['shift_id'])) {
            $db->prepare("
                UPDATE qs_shifts
                SET status     = 'cancelled',
                    student_id = NULL
                WHERE shift_id = :shift_id
            ")->execute(['shift_id' => $request['shift_id']]);
        }

        // ─────────────────────────────────────────────────────
        // EMPLOYER: UNDO (back to pending) — reopen shift
        // ─────────────────────────────────────────────────────
        if ($role === 'employer' && $status === 'pending'
            && !empty($request['shift_id'])) {
            $db->prepare("
                UPDATE qs_shifts
                SET status     = 'open',
                    student_id = NULL
                WHERE shift_id = :shift_id
            ")->execute(['shift_id' => $request['shift_id']]);
        }

        // ─────────────────────────────────────────────────────
        // Notify student when employer accepts or denies
        // ─────────────────────────────────────────────────────
        if ($role === 'employer' && in_array($status, ['accepted', 'denied'])) {
            $dateLabel = date("D, j M Y", strtotime($request['date']));
            $detail    = $request['time_slot'] ?? '';

            // Get richer detail from the shift row
            if (!empty($request['shift_id'])) {
                $sr = $db->prepare("
                    SELECT start_time, end_time, location
                    FROM qs_shifts WHERE shift_id = :sid
                ");
                $sr->execute(['sid' => $request['shift_id']]);
                $row = $sr->fetch();
                if ($row) {
                    $detail = "{$row['start_time']} – {$row['end_time']}"
                            . ($row['location'] ? " at {$row['location']}" : "");
                }
            }

            $message = $status === 'accepted'
                ? "Your shift request for {$dateLabel} has been accepted! ✅"
                : "Your shift request for {$dateLabel} has been declined. ❌";

            $db->prepare("
                INSERT INTO qs_notifications
                    (user_id, type, message, detail)
                VALUES
                    (:user_id, :type, :message, :detail)
            ")->execute([
                'user_id' => $request['student_id'],
                'type'    => $status,
                'message' => $message,
                'detail'  => $detail,
            ]);
        }

        echo json_encode([
            "message"    => "Request updated to '{$status}' successfully.",
            "request_id" => (int) $request['request_id'],
            "shift_id"   => (int) ($request['shift_id'] ?? 0),
            "status"     => $status,
        ]);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}