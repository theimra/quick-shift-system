<?php
// backend/requests/getIncomingRequests.php
// ─── Quick Shift – Employer Views Incoming Student Requests ──

function getIncomingRequests() {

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
        echo json_encode(["message" => "Only employers can view incoming requests."]);
        exit();
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        http_response_code(405);
        echo json_encode(["message" => "Method not allowed"]);
        exit();
    }

    $employerId = (int) $_SESSION['userID'];

    // ── Optional status filter e.g. ?status=pending ───────────
    $statusFilter  = isset($_GET['status']) ? trim($_GET['status']) : null;
    $validStatuses = ['pending', 'accepted', 'denied'];
    if ($statusFilter !== null && !in_array($statusFilter, $validStatuses)) {
        http_response_code(400);
        echo json_encode(["message" => "Invalid status filter."]);
        exit();
    }

    try {
        $db = getConnection();

        // ── FIX: Only return requests submitted BY students ───
        // Match students whose company = this employer's business_name
        // This excludes employer-assigned shifts from appearing here
        $sql = "
            SELECT
                r.request_id,
                r.date,
                r.time_slot,
                r.note,
                r.status,
                r.created_at        AS submitted_at,
                s.shift_id,
                s.start_time,
                s.end_time,
                s.location,
                s.position,
                u.user_id           AS student_id,
                u.name              AS student_name,
                u.email             AS student_email,
                u.student_id        AS student_number
            FROM qs_requests r
            JOIN qs_users u ON r.student_id = u.user_id
            LEFT JOIN qs_shifts s ON r.shift_id = s.shift_id
            WHERE u.role = 'student'
              AND u.company = (
                  SELECT business_name FROM qs_users
                  WHERE user_id = :employer_id
                  LIMIT 1
              )
        ";

        $params = ['employer_id' => $employerId];

        // ── Optional status filter ────────────────────────────
        if ($statusFilter !== null) {
            $sql .= " AND r.status = :status";
            $params['status'] = $statusFilter;
        }

        $sql .= " ORDER BY r.created_at DESC";

        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $requests = $stmt->fetchAll();

        // ── Cast types ────────────────────────────────────────
        foreach ($requests as &$req) {
            $req['request_id'] = (int) $req['request_id'];
            $req['student_id'] = (int) $req['student_id'];
            $req['shift_id']   = $req['shift_id'] ? (int) $req['shift_id'] : null;
            $req['submitted_at'] = date("Y-m-d H:i", strtotime($req['submitted_at']));
        }

        echo json_encode($requests);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}