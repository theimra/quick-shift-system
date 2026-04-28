<?php
// backend/auth/updateProfile.php
// ─── Quick Shift – Update Student or Employer Profile ────────

function updateProfile() {

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'PATCH') {
        http_response_code(405);
        echo json_encode(["message" => "Method not allowed"]);
        exit();
    }

    // ── Auth check ────────────────────────────────────────────
    if (empty($_SESSION['userID'])) {
        http_response_code(401);
        echo json_encode(["message" => "Unauthorized. Please log in."]);
        exit();
    }

    $userId = (int) $_SESSION['userID'];
    $role   = $_SESSION['role'] ?? null;

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(["message" => "Invalid JSON body."]);
        exit();
    }

    // ── Shared required fields ────────────────────────────────
    $name     = isset($input['name'])     ? trim($input['name'])     : '';
    $email    = isset($input['email'])    ? trim($input['email'])    : '';
    $password = isset($input['password']) ? $input['password']       : '';

    if ($name === '' || $email === '') {
        http_response_code(400);
        echo json_encode(["message" => "Name and email are required."]);
        exit();
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(["message" => "Invalid email address."]);
        exit();
    }

    if ($password !== '' && strlen($password) < 8) {
        http_response_code(400);
        echo json_encode(["message" => "Password must be at least 8 characters."]);
        exit();
    }

    // ── Role-specific fields ──────────────────────────────────
    $studentId    = null;
    $company      = null;
    $businessName = null;
    $phone        = null;

    if ($role === 'student') {
        $studentId = isset($input['studentId']) ? trim($input['studentId']) : '';
        $company   = isset($input['company'])   ? trim($input['company'])   : '';
    }

    if ($role === 'employer') {
        $businessName = isset($input['businessName']) ? trim($input['businessName']) : '';
        $phone        = isset($input['phone'])        ? trim($input['phone'])        : null;
    }

    try {
        $db = getConnection();

        // ── Check email not taken by another user ─────────────
        $emailCheck = $db->prepare("
            SELECT user_id FROM qs_users
            WHERE email = :email AND user_id <> :user_id
            LIMIT 1
        ");
        $emailCheck->execute(['email' => $email, 'user_id' => $userId]);
        if ($emailCheck->fetch()) {
            http_response_code(409);
            echo json_encode(["message" => "This email is already used by another account."]);
            exit();
        }

        // ── Build dynamic UPDATE query ────────────────────────
        $sql = "UPDATE qs_users SET
                    name  = :name,
                    email = :email";

        $params = [
            'name'    => $name,
            'email'   => $email,
            'user_id' => $userId,
        ];

        // Optional password update
        if ($password !== '') {
            $sql .= ", password_hash = :password_hash";
            $params['password_hash'] = password_hash($password, PASSWORD_DEFAULT);
        }

        // Student-specific fields
        if ($role === 'student') {
            $sql .= ", student_id = :student_id, company = :company";
            $params['student_id'] = $studentId;
            $params['company']    = $company;
        }

        // Employer-specific fields
        if ($role === 'employer') {
            $sql .= ", business_name = :business_name, phone = :phone";
            $params['business_name'] = $businessName;
            $params['phone']         = $phone;
        }

        $sql .= " WHERE user_id = :user_id";

        $stmt = $db->prepare($sql);
        $stmt->execute($params);

        // ── Update session with new values ────────────────────
        $_SESSION['name']  = $name;
        $_SESSION['email'] = $email;

        if ($role === 'student') {
            $_SESSION['studentId'] = $studentId;
            $_SESSION['company']   = $company;
        }
        if ($role === 'employer') {
            $_SESSION['businessName'] = $businessName;
            $_SESSION['phone']        = $phone;
        }

        echo json_encode(["message" => "Profile updated successfully."]);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}