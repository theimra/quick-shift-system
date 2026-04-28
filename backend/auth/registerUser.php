<?php
// backend/auth/registerUser.php
// ─── Quick Shift – Register Student or Employer ───────────────

function registerUser() {

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(["message" => "Method not allowed"]);
        exit();
    }

    $input = json_decode(file_get_contents('php://input'), true);

    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(["message" => "Invalid JSON body"]);
        exit();
    }

    // ── Read shared fields ────────────────────────────────────
    $name     = isset($input['name'])     ? trim($input['name'])     : '';
    $email    = isset($input['email'])    ? trim($input['email'])    : '';
    $password = isset($input['password']) ? $input['password']       : '';
    $role     = isset($input['role'])     ? trim($input['role'])     : 'student';

    // ── Validate role ─────────────────────────────────────────
    if (!in_array($role, ['student', 'employer'])) {
        http_response_code(400);
        echo json_encode(["message" => "Invalid role. Must be student or employer."]);
        exit();
    }

    // ── Validate shared required fields ───────────────────────
    if ($name === '' || $email === '' || $password === '') {
        http_response_code(400);
        echo json_encode(["message" => "Name, email and password are required."]);
        exit();
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(["message" => "Invalid email address."]);
        exit();
    }

    if (strlen($password) < 8) {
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

        if ($studentId === '' || $company === '') {
            http_response_code(400);
            echo json_encode(["message" => "Student ID and company name are required."]);
            exit();
        }
    }

    if ($role === 'employer') {
        $businessName = isset($input['businessName']) ? trim($input['businessName']) : '';
        $phone        = isset($input['phone'])        ? trim($input['phone'])        : null;

        if ($businessName === '') {
            http_response_code(400);
            echo json_encode(["message" => "Business name is required."]);
            exit();
        }
    }

    // ── Hash password ─────────────────────────────────────────
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    try {
        $db = getConnection();

        // ── Check email not already taken ─────────────────────
        $check = $db->prepare("
            SELECT user_id FROM qs_users
            WHERE email = :email LIMIT 1
        ");
        $check->execute(['email' => $email]);
        if ($check->fetch()) {
            http_response_code(409);
            echo json_encode(["message" => "An account with this email already exists."]);
            exit();
        }

        // ── Insert new user ───────────────────────────────────
        $stmt = $db->prepare("
            INSERT INTO qs_users
                (name, email, password_hash, role,
                 student_id, company, business_name, phone)
            VALUES
                (:name, :email, :password_hash, :role,
                 :student_id, :company, :business_name, :phone)
        ");
        $stmt->execute([
            'name'          => $name,
            'email'         => $email,
            'password_hash' => $passwordHash,
            'role'          => $role,
            'student_id'    => $studentId,
            'company'       => $company,
            'business_name' => $businessName,
            'phone'         => $phone,
        ]);

        $newUserId = (int) $db->lastInsertId();

        http_response_code(201);
        echo json_encode([
            "message" => "Account created successfully.",
            "userID"  => $newUserId,
            "role"    => $role,
        ]);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}