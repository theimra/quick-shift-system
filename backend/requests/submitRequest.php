<?php
// backend/requests/submitRequest.php
// ─── Quick Shift – Student Submits a Shift Request ───────────

function submitRequest() {

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    // ── Auth check ────────────────────────────────────────────
    if (empty($_SESSION['userID'])) {
        http_response_code(401);
        echo json_encode(["message" => "Unauthorized. Please log in."]);
        exit();
    }

    // ── Student only ──────────────────────────────────────────
    if ($_SESSION['role'] !== 'student') {
        http_response_code(403);
        echo json_encode(["message" => "Only students can submit shift requests."]);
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

    // ── Read fields ───────────────────────────────────────────
    $date      = isset($input['date'])      ? trim($input['date'])      : '';
    $timeSlot  = isset($input['time_slot']) ? trim($input['time_slot']) : '';
    $note      = isset($input['note'])      ? trim($input['note'])      : null;
    $shiftId   = isset($input['shift_id'])  ? (int) $input['shift_id'] : null;

    // ── Validate ──────────────────────────────────────────────
    if ($date === '') {
        http_response_code(400);
        echo json_encode(["message" => "Date is required."]);
        exit();
    }

    if ($timeSlot === '') {
        http_response_code(400);
        echo json_encode(["message" => "Please select a preferred time slot."]);
        exit();
    }

    // ── Validate date format ──────────────────────────────────
    $parsedDate = DateTime::createFromFormat('Y-m-d', $date);
    if (!$parsedDate) {
        http_response_code(400);
        echo json_encode(["message" => "Invalid date format. Use YYYY-MM-DD."]);
        exit();
    }

    $studentId = (int) $_SESSION['userID'];

    try {
        $db = getConnection();

        // ── Check student hasn't already requested this date ──
        $dupCheck = $db->prepare("
            SELECT request_id FROM qs_requests
            WHERE student_id = :student_id
              AND date        = :date
              AND status     != 'denied'
            LIMIT 1
        ");
        $dupCheck->execute([
            'student_id' => $studentId,
            'date'       => $date,
        ]);
        if ($dupCheck->fetch()) {
            http_response_code(409);
            echo json_encode(["message" => "You have already submitted a request for this date."]);
            exit();
        }

        // ── Insert the request ────────────────────────────────
        $stmt = $db->prepare("
            INSERT INTO qs_requests
                (student_id, shift_id, date, time_slot, note, status)
            VALUES
                (:student_id, :shift_id, :date, :time_slot, :note, 'pending')
        ");
        $stmt->execute([
            'student_id' => $studentId,
            'shift_id'   => $shiftId,
            'date'       => $date,
            'time_slot'  => $timeSlot,
            'note'       => $note ?: null,
        ]);

        $requestId = (int) $db->lastInsertId();

        // ── Notify the employer ───────────────────────────────
        // Find the employer linked to the student's company
        $empStmt = $db->prepare("
            SELECT u.user_id
            FROM qs_users u
            WHERE u.role          = 'employer'
              AND u.business_name = (
                  SELECT company FROM qs_users
                  WHERE user_id = :student_id
                  LIMIT 1
              )
            LIMIT 1
        ");
        $empStmt->execute(['student_id' => $studentId]);
        $employer = $empStmt->fetch();

        if ($employer) {
            $studentName = $_SESSION['name'] ?? 'A student';
            $dateLabel   = date("D, j M Y", strtotime($date));

            $notifStmt = $db->prepare("
                INSERT INTO qs_notifications
                    (user_id, type, message, detail)
                VALUES
                    (:user_id, 'new_request', :message, :detail)
            ");
            $notifStmt->execute([
                'user_id' => $employer['user_id'],
                'message' => "{$studentName} has requested a shift on {$dateLabel}.",
                'detail'  => $timeSlot,
            ]);
        }

        http_response_code(201);
        echo json_encode([
            "message"    => "Shift request submitted successfully.",
            "request_id" => $requestId,
        ]);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}