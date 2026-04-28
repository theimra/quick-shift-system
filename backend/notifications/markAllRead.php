<?php
// backend/notifications/markAllRead.php
// ─── Quick Shift – Mark All Notifications as Read ────────────

function markAllRead() {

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

    $userId = (int) $_SESSION['userID'];

    try {
        $db = getConnection();

        // ── Mark all unread notifications as read ─────────────
        $stmt = $db->prepare("
            UPDATE qs_notifications
            SET is_read = 1
            WHERE user_id = :user_id
              AND is_read  = 0
        ");
        $stmt->execute(['user_id' => $userId]);

        $updatedCount = $stmt->rowCount();

        echo json_encode([
            "message"       => "All notifications marked as read.",
            "updated_count" => $updatedCount,
            "unread_count"  => 0,
        ]);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}