<?php
// backend/notifications/getNotifications.php
// ─── Quick Shift – Get Notifications for Logged-in User ──────

function getNotifications() {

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

    $userId = (int) $_SESSION['userID'];

    // ── Optional limit e.g. ?limit=20 ────────────────────────
    $limit = isset($_GET['limit']) ? (int) $_GET['limit'] : 50;
    $limit = max(1, min($limit, 100)); // cap between 1–100

    // ── Optional unread only e.g. ?unread=1 ──────────────────
    $unreadOnly = isset($_GET['unread']) && $_GET['unread'] === '1';

    try {
        $db = getConnection();

        $sql = "
            SELECT
                notif_id,
                type,
                message,
                detail,
                is_read,
                created_at
            FROM qs_notifications
            WHERE user_id = :user_id
        ";

        $params = ['user_id' => $userId];

        // ── Apply unread filter ───────────────────────────────
        if ($unreadOnly) {
            $sql .= " AND is_read = 0";
        }

        $sql .= " ORDER BY created_at DESC LIMIT :limit";

        $stmt = $db->prepare($sql);
        $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
        $stmt->bindValue(':limit',   $limit,  PDO::PARAM_INT);
        $stmt->execute();

        $notifications = $stmt->fetchAll();

        // ── Cast types + format dates ─────────────────────────
        foreach ($notifications as &$notif) {
            $notif['notif_id'] = (int) $notif['notif_id'];
            $notif['is_read']  = (bool) $notif['is_read'];
            $notif['created_at'] = date(
                "Y-m-d H:i:s",
                strtotime($notif['created_at'])
            );
        }

        // ── Also return unread count ──────────────────────────
        $countStmt = $db->prepare("
            SELECT COUNT(*) AS unread_count
            FROM qs_notifications
            WHERE user_id = :user_id
              AND is_read  = 0
        ");
        $countStmt->execute(['user_id' => $userId]);
        $unreadCount = (int) $countStmt->fetch()['unread_count'];

        echo json_encode([
            "notifications" => $notifications,
            "unread_count"  => $unreadCount,
        ]);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}