<?php
// backend/auth/loginUser.php
// ─── Quick Shift – Login Student or Employer ─────────────────

function loginUser() {

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(["message" => "Method not allowed"]);
        exit();
    }

    $input = json_decode(file_get_contents('php://input'), true);

    if (!is_array($input) || empty($input['email']) || empty($input['password'])) {
        http_response_code(400);
        echo json_encode(["message" => "Email and password are required."]);
        exit();
    }

    $email    = trim($input['email']);
    $password = $input['password'];
    $role     = isset($input['role']) ? trim($input['role']) : null;

    try {
        $db = getConnection();

        // ── Fetch user by email ───────────────────────────────
        $stmt = $db->prepare("
            SELECT
                user_id,
                name,
                email,
                password_hash,
                role,
                student_id,
                company,
                business_name,
                phone
            FROM qs_users
            WHERE email = :email
            LIMIT 1
        ");
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        // ── Check user exists ─────────────────────────────────
        if (!$user) {
            http_response_code(401);
            echo json_encode(["message" => "Invalid email or password."]);
            exit();
        }

        // ── Verify password ───────────────────────────────────
        if (!password_verify($password, $user['password_hash'])) {
            http_response_code(401);
            echo json_encode(["message" => "Invalid email or password."]);
            exit();
        }

        // ── Check role matches selected tab ───────────────────
        // Prevents a student logging in via the Employer tab
        if ($role !== null && $user['role'] !== $role) {
            http_response_code(401);
            echo json_encode([
                "message" => "No " . $role . " account found with these credentials."
            ]);
            exit();
        }

        // ── Regenerate session ID for security ────────────────
        session_regenerate_id(true);

        // ── Store core fields in session ──────────────────────
        $_SESSION['userID'] = (int) $user['user_id'];
        $_SESSION['name']   = $user['name'];
        $_SESSION['email']  = $user['email'];
        $_SESSION['role']   = $user['role'];

        // ── Build base response ───────────────────────────────
        $response = [
            "message" => "Login successful.",
            "userID"  => (int) $user['user_id'],
            "name"    => $user['name'],
            "email"   => $user['email'],
            "role"    => $user['role'],
        ];

        // ── Add student-specific fields ───────────────────────
        if ($user['role'] === 'student') {
            $_SESSION['studentId'] = $user['student_id'];
            $_SESSION['company']   = $user['company'];

            $response['studentId'] = $user['student_id'] ?? '';
            $response['company']   = $user['company']    ?? '';
        }

        // ── Add employer-specific fields ──────────────────────
        if ($user['role'] === 'employer') {
            $_SESSION['businessName'] = $user['business_name'];
            $_SESSION['phone']        = $user['phone'];

            $response['businessName'] = $user['business_name'] ?? '';
            $response['phone']        = $user['phone']         ?? '';
        }

        echo json_encode($response);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}