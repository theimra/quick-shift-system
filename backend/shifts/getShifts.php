<?php
// backend/shifts/getShifts.php
// ─── Quick Shift – Get Shifts ────────────────────────────────

function getShifts() {

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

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
    $role   = $_SESSION['role'] ?? 'student';

    try {
        $db = getConnection();

        // ─────────────────────────────────────────────────────
        // STUDENT view
        //
        // Shows every shift where this student has an accepted
        // request linked to it. Covers both:
        //   (a) postShift.php  — employer posted, auto-accepted
        //       request created, shift_id set from the start
        //   (b) updateRequest  — student free request accepted,
        //       shift row inserted and shift_id written back
        //
        // The JOIN on shift_id works for both because after
        // updateRequest the request always has shift_id set.
        // ─────────────────────────────────────────────────────
        if ($role === 'student') {
            $stmt = $db->prepare("
                SELECT
                    s.shift_id,
                    s.date,
                    s.start_time,
                    s.end_time,
                    s.location,
                    s.position,
                    s.notes,
                    s.status        AS shift_status,
                    u.name          AS employer_name,
                    u.business_name,
                    r.request_id,
                    r.status        AS request_status
                FROM qs_shifts   s
                JOIN qs_users    u ON u.user_id    = s.employer_id
                JOIN qs_requests r ON r.shift_id   = s.shift_id
                                  AND r.student_id = :student_id
                                  AND r.status     = 'accepted'
                WHERE s.status != 'cancelled'
                ORDER BY s.date ASC, s.start_time ASC
            ");
            $stmt->execute(['student_id' => $userId]);

        // ─────────────────────────────────────────────────────
        // EMPLOYER view
        //
        // student_name comes from qs_users via s.student_id —
        // set by both postShift.php and updateRequest.php.
        // Two separate LEFT JOINs on qs_requests:
        //   r_acc  — the accepted request (for request_status)
        //   r_all  — all requests (for request_count)
        // ─────────────────────────────────────────────────────
        } else {
            $fetchAll = isset($_GET['all']) && $_GET['all'] === '1';

            $baseSelect = "
                SELECT
                    s.shift_id,
                    s.date,
                    s.start_time,
                    s.end_time,
                    s.location,
                    s.position,
                    s.notes,
                    s.status                AS shift_status,
                    u.name                  AS student_name,
                    r_acc.status            AS request_status,
                    COUNT(r_all.request_id) AS request_count
                FROM qs_shifts s
                LEFT JOIN qs_users    u
                       ON u.user_id      = s.student_id
                LEFT JOIN qs_requests  r_acc
                       ON r_acc.shift_id = s.shift_id
                      AND r_acc.status   = 'accepted'
                LEFT JOIN qs_requests  r_all
                       ON r_all.shift_id = s.shift_id
                WHERE s.employer_id = :employer_id
                  AND s.status     != 'cancelled'
            ";

            if ($fetchAll) {
                $stmt = $db->prepare("
                    $baseSelect
                    GROUP BY s.shift_id, s.date, s.start_time, s.end_time,
                             s.location, s.position, s.notes, s.status,
                             u.name, r_acc.status
                    ORDER BY s.date DESC
                ");
                $stmt->execute(['employer_id' => $userId]);

            } else {
                $weekOffset = isset($_GET['week']) ? (int) $_GET['week'] : 0;
                $weekOffset = max(0, min($weekOffset, 4));

                $now       = new DateTime();
                $dayOfWeek = (int) $now->format('N');
                $monday    = clone $now;
                $monday->modify('-' . ($dayOfWeek - 1) . ' days');
                $monday->modify('+' . ($weekOffset * 7) . ' days');
                $sunday = clone $monday;
                $sunday->modify('+6 days');

                $stmt = $db->prepare("
                    $baseSelect
                      AND s.date BETWEEN :week_start AND :week_end
                    GROUP BY s.shift_id, s.date, s.start_time, s.end_time,
                             s.location, s.position, s.notes, s.status,
                             u.name, r_acc.status
                    ORDER BY s.date ASC, s.start_time ASC
                ");
                $stmt->execute([
                    'employer_id' => $userId,
                    'week_start'  => $monday->format('Y-m-d'),
                    'week_end'    => $sunday->format('Y-m-d'),
                ]);
            }
        }

        $shifts = $stmt->fetchAll();

        foreach ($shifts as &$shift) {
            $shift['shift_id'] = (int) $shift['shift_id'];
            if (isset($shift['request_id'])) {
                $shift['request_id'] = $shift['request_id']
                    ? (int) $shift['request_id'] : null;
            }
            if (isset($shift['request_count'])) {
                $shift['request_count'] = (int) $shift['request_count'];
            }
        }

        echo json_encode($shifts);
        exit();

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database error. Please try again."]);
        exit();
    }
}