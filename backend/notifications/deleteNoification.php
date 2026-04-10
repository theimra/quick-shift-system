<?php
// backend/notifications/deleteNotification.php
// ─── Quick Shift – Delete One or All Notifications ───────────

function deleteNotification() {

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    // ── Auth check ────────────────────────────────────────────
    if (empty($_SESSION['userID'])) {
        http_response_code(401);
        echo json_encode(["message" => "Unauthorized. Please log in."]);
        exit();
    }

    // ── Both employers and students may delete their own notifs
    $allowed = ['employer', 'student'];
    if (!in_array($_SESSION['role'] ?? '', $allowed)) {
        http_response_code(403);
        echo json_encode(["message" => "Access denied."]);
        exit();
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
        http_response_code(405);
        echo json_encode(["message" => "Method not allowed."]);
        exit();
    }

    $userId = (int) $_SESSION['userID'];

    $input     = json_decode(file_get_contents('php://input'), true);
    $notifId   = isset($input['notif_id'])  ? (int) $input['notif_id'] : 0;
    $deleteAll = isset($input['delete_all']) && $input['delete_all'] === true;

    if (!$deleteAll && $notifId <= 0) {
        http_response_code(400);
        echo json_encode(["message" => "Provide notif_id or delete_all: true."]);
        exit();
    }

    try {
        $db = getConnection();

        if ($deleteAll) {
            // ── Delete every notification belonging to this user ─
            $stmt = $db->prepare("
                DELETE FROM qs_notifications
                WHERE user_id = :user_id
            ");
            $stmt->execute(['user_id' => $userId]);

            echo json_encode([
                "message" => "All notifications deleted.",
                "deleted" => $stmt->rowCount(),
            ]);

        } else {
            // ── Delete a single notification ──────────────────
            // Confirm it belongs to this user before deleting
            $stmt = $db->prepare("
                DELETE FROM qs_notifications
                WHERE notif_id = :notif_id
                  AND user_id  = :user_id
            ");
            $stmt->execute([
                'notif_id' => $notifId,
                'user_id'  => $userId,
            ]);

            if ($stmt->rowCount() === 0) {
                http_response_code(404);
                echo json_encode(["message" => "Notification not found."]);
                exit();
            }

            echo json_encode(["message" => "Notification deleted."]);
        }

        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}