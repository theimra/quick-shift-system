<?php
// backend/notifications/markRead.php
// ─── Quick Shift – Mark a Single Notification as Read ────────

function markRead() {

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    // ── Auth check ────────────────────────────────────────────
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

    // ── Validate notif_id ─────────────────────────────────────
    $notifId = isset($input['notif_id']) ? (int) $input['notif_id'] : 0;
    if ($notifId <= 0) {
        http_response_code(400);
        echo json_encode(["message" => "notif_id is required."]);
        exit();
    }

    $userId = (int) $_SESSION['userID'];

    try {
        $db = getConnection();

        // ── Update only if notification belongs to this user ──
        $stmt = $db->prepare("
            UPDATE qs_notifications
            SET is_read = 1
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

        // ── Return updated unread count ───────────────────────
        $countStmt = $db->prepare("
            SELECT COUNT(*) AS unread_count
            FROM qs_notifications
            WHERE user_id = :user_id
              AND is_read  = 0
        ");
        $countStmt->execute(['user_id' => $userId]);
        $unreadCount = (int) $countStmt->fetch()['unread_count'];

        echo json_encode([
            "message"      => "Notification marked as read.",
            "unread_count" => $unreadCount,
        ]);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}