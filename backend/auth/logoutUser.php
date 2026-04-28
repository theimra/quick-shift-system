<?php
// backend/auth/logoutUser.php
// ─── Quick Shift – Logout User ───────────────────────────────

function logoutUser() {

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    // ── FIX: Only allow POST requests ─────────────────────────
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(["message" => "Method not allowed."]);
        exit();
    }

    if (empty($_SESSION['userID'])) {
        echo json_encode(["message" => "No user is currently logged in."]);
        exit();
    }

    // ── Clear session data ────────────────────────────────────
    $_SESSION = [];

    // ── Destroy session cookie ────────────────────────────────
    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            '/quickshift/',
            $params["domain"],
            $params["secure"],
            $params["httponly"]
        );
    }

    session_destroy();

    echo json_encode(["message" => "Logged out successfully."]);
    exit();
}