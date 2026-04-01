<?php
// backend/requests/cancelRequest.php
// ─── Quick Shift – Student Cancels a Shift Request ───────────

function cancelRequest() {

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
        echo json_encode(["message" => "Only students can cancel requests."]);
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

    // ── Validate request_id ───────────────────────────────────
    $requestId = isset($input['request_id']) ? (int) $input['request_id'] : 0;
    if ($requestId <= 0) {
        http_response_code(400);
        echo json_encode(["message" => "request_id is required."]);
        exit();
    }

    $studentId = (int) $_SESSION['userID'];

    try {
        $db = getConnection();

        // ── Check request exists + belongs to student ─────────
        $check = $db->prepare("
            SELECT request_id, status, shift_id
            FROM qs_requests
            WHERE request_id = :request_id
              AND student_id  = :student_id
            LIMIT 1
        ");
        $check->execute([
            'request_id' => $requestId,
            'student_id' => $studentId,
        ]);
        $request = $check->fetch();

        if (!$request) {
            http_response_code(404);
            echo json_encode(["message" => "Request not found."]);
            exit();
        }

        // ── FIX: Allow cancellation of both pending and accepted
        // Denied requests cannot be cancelled (nothing to undo)
        if ($request['status'] === 'denied') {
            http_response_code(400);
            echo json_encode([
                "message" => "Denied requests cannot be cancelled."
            ]);
            exit();
        }

        // ── Delete the request ────────────────────────────────
        $delete = $db->prepare("
            DELETE FROM qs_requests
            WHERE request_id = :request_id
              AND student_id  = :student_id
        ");
        $delete->execute([
            'request_id' => $requestId,
            'student_id' => $studentId,
        ]);

        // ── If linked to a shift, reopen it ───────────────────
        if ($request['shift_id']) {
            $db->prepare("
                UPDATE qs_shifts SET status = 'open'
                WHERE shift_id = :shift_id
            ")->execute(['shift_id' => $request['shift_id']]);
        }

        // ── Notify employer of cancellation ───────────────────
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
            $statusLabel = $request['status'] === 'accepted'
                ? 'an accepted shift'
                : 'a shift request';

            $notifStmt = $db->prepare("
                INSERT INTO qs_notifications
                    (user_id, type, message, detail)
                VALUES
                    (:user_id, 'cancelled', :message, :detail)
            ");
            $notifStmt->execute([
                'user_id' => $employer['user_id'],
                'message' => "{$studentName} has cancelled {$statusLabel}.",
                'detail'  => "Request #$requestId has been withdrawn.",
            ]);
        }

        echo json_encode(["message" => "Request cancelled successfully."]);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}