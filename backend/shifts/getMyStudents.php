<?php
// backend/shifts/getMyStudents.php
// ─── Quick Shift – Get Students Linked to This Employer ──────
// FIX: Was previously just a raw SQL snippet with no PHP wrapper.
// Now a proper function consistent with all other backend files.

function getMyStudents() {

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

        // ── Returns all students whose company matches ─────────
        // the employer's business_name
        $stmt = $db->prepare("
            SELECT user_id, name, email, student_id
            FROM qs_users
            WHERE role    = 'student'
              AND company = (
                  SELECT business_name FROM qs_users
                  WHERE user_id = :employer_id
              )
            ORDER BY name ASC
        ");
        $stmt->execute(['employer_id' => $employerId]);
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