<?php
// backend/requests/getMyRequests.php
// ─── Quick Shift – Get All Requests for Logged-in Student ────

function getMyRequests() {

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    // ── Auth check ────────────────────────────────────────────
    if (empty($_SESSION['userID'])) {
        http_response_code(401);
        echo json_encode(["message" => "Unauthorized. Please log in."]);
        exit();
    }

    // ── Student only ──────────────────────────────────────────
    if ($_SESSION['role'] !== 'student') {
        http_response_code(403);
        echo json_encode(["message" => "Only students can view their requests."]);
        exit();
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        http_response_code(405);
        echo json_encode(["message" => "Method not allowed"]);
        exit();
    }

    $studentId = (int) $_SESSION['userID'];

    // ── Optional status filter e.g. ?status=pending ───────────
    $statusFilter = isset($_GET['status']) ? trim($_GET['status']) : null;
    $validStatuses = ['pending', 'accepted', 'denied'];
    if ($statusFilter !== null && !in_array($statusFilter, $validStatuses)) {
        http_response_code(400);
        echo json_encode(["message" => "Invalid status filter."]);
        exit();
    }

    try {
        $db = getConnection();

        // ── Base query ────────────────────────────────────────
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
                u.name              AS employer_name,
                u.business_name
            FROM qs_requests r
            LEFT JOIN qs_shifts s ON r.shift_id  = s.shift_id
            LEFT JOIN qs_users  u ON s.employer_id = u.user_id
            WHERE r.student_id = :student_id
        ";

        $params = ['student_id' => $studentId];

        // ── Apply optional status filter ──────────────────────
        if ($statusFilter !== null) {
            $sql .= " AND r.status = :status";
            $params['status'] = $statusFilter;
        }

        $sql .= " ORDER BY r.created_at DESC";

        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $requests = $stmt->fetchAll();

        // ── Cast types + format dates ─────────────────────────
        foreach ($requests as &$req) {
            $req['request_id'] = (int) $req['request_id'];
            $req['shift_id']   = $req['shift_id'] ? (int) $req['shift_id'] : null;

            // Format submitted_at nicely e.g. "2026-03-05 10:22"
            $req['submitted_at'] = date(
                "Y-m-d H:i",
                strtotime($req['submitted_at'])
            );

            // Use business_name if employer_name is null
            if (empty($req['employer_name']) && !empty($req['business_name'])) {
                $req['employer_name'] = $req['business_name'];
            }

            // Use company from student profile as fallback location
            if (empty($req['location'])) {
                $req['location'] = $_SESSION['company'] ?? '—';
            }
        }

        echo json_encode($requests);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}