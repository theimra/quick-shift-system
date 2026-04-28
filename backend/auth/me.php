<?php
// backend/auth/me.php
// ─── Quick Shift – Get Current Logged-in User ────────────────

function me() {

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    // ── Check session exists ──────────────────────────────────
    if (!isset($_SESSION['userID'])) {
        http_response_code(401);
        echo json_encode(["message" => "Not authenticated."]);
        exit();
    }

    // ── If session already has full data return it directly ───
    if (
        isset($_SESSION['name'])  &&
        isset($_SESSION['email']) &&
        isset($_SESSION['role'])
    ) {
        $response = [
            "userID" => $_SESSION['userID'],
            "name"   => $_SESSION['name'],
            "email"  => $_SESSION['email'],
            "role"   => $_SESSION['role'],
        ];

        // Add role-specific cached session fields if available
        if ($_SESSION['role'] === 'student') {
            $response['studentId'] = $_SESSION['studentId'] ?? null;
            $response['company']   = $_SESSION['company']   ?? null;
        }
        if ($_SESSION['role'] === 'employer') {
            $response['businessName'] = $_SESSION['businessName'] ?? null;
            $response['phone']        = $_SESSION['phone']        ?? null;
        }

        echo json_encode($response);
        exit();
    }

    // ── Otherwise fetch fresh from database ───────────────────
    try {
        $db = getConnection();

        $stmt = $db->prepare("
            SELECT user_id, name, email, role,
                   student_id, company, business_name, phone
            FROM qs_users
            WHERE user_id = :user_id
            LIMIT 1
        ");
        $stmt->execute(['user_id' => $_SESSION['userID']]);
        $user = $stmt->fetch();

        if (!$user) {
            http_response_code(401);
            echo json_encode(["message" => "User not found."]);
            exit();
        }

        // ── Refresh session with latest data ──────────────────
        $_SESSION['name']  = $user['name'];
        $_SESSION['email'] = $user['email'];
        $_SESSION['role']  = $user['role'];

        // ── Build response ────────────────────────────────────
        $response = [
            "userID" => (int) $user['user_id'],
            "name"   => $user['name'],
            "email"  => $user['email'],
            "role"   => $user['role'],
        ];

        if ($user['role'] === 'student') {
            $_SESSION['studentId']    = $user['student_id'];
            $_SESSION['company']      = $user['company'];
            $response['studentId']    = $user['student_id'];
            $response['company']      = $user['company'];
        }

        if ($user['role'] === 'employer') {
            $_SESSION['businessName']    = $user['business_name'];
            $_SESSION['phone']           = $user['phone'];
            $response['businessName']    = $user['business_name'];
            $response['phone']           = $user['phone'];
        }

        echo json_encode($response);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}