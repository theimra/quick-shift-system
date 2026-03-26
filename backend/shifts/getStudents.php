<?php
// backend/shifts/getStudents.php
// ─── Quick Shift – Get Students Linked to This Employer ──────

function getStudents() {

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    // ── Auth check ────────────────────────────────────────────
    if (empty($_SESSION['userID'])) {
        http_response_code(401);
        echo json_encode(["message" => "Unauthorized. Please log in."]);
        exit();
    }

    // ── Employer only ─────────────────────────────────────────
    if ($_SESSION['role'] !== 'employer') {
        http_response_code(403);
        echo json_encode(["message" => "Only employers can view their staff list."]);
        exit();
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        http_response_code(405);
        echo json_encode(["message" => "Method not allowed."]);
        exit();
    }

    $employerId = (int) $_SESSION['userID'];

    try {
        $db = getConnection();

        // ── Get employer's business name first ────────────────
        $empStmt = $db->prepare("
            SELECT business_name
            FROM qs_users
            WHERE user_id = :employer_id
            LIMIT 1
        ");
        $empStmt->execute(['employer_id' => $employerId]);
        $employer = $empStmt->fetch();

        if (!$employer || empty($employer['business_name'])) {
            http_response_code(400);
            echo json_encode(["message" => "Employer business name not set."]);
            exit();
        }

        $businessName = $employer['business_name'];

        // ── Fetch all students whose company matches ──────────
        $stmt = $db->prepare("
            SELECT
                user_id,
                name,
                email,
                student_id,
                created_at
            FROM qs_users
            WHERE role    = 'student'
              AND company = :business_name
            ORDER BY name ASC
        ");
        $stmt->execute(['business_name' => $businessName]);
        $students = $stmt->fetchAll();

        // ── Cast types ────────────────────────────────────────
        foreach ($students as &$s) {
            $s['user_id'] = (int) $s['user_id'];
        }

        echo json_encode($students);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}