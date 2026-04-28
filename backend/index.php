<?php
// backend/index.php
// ─── Quick Shift – Main API Router ───────────────────────────

// ── CORS headers ─────────────────────────────────────────────
$allowedOrigins = [
    "https://w25038002.nuwebspace.co.uk",
    "http://localhost:5173",
    "http://localhost:3000",
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowedOrigins)) {
    header("Access-Control-Allow-Origin: $origin");
    header("Access-Control-Allow-Credentials: true");
}

header("Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

// Prevent caching
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
header("Pragma: no-cache");
header("Expires: 0");

// ── Handle preflight OPTIONS request ─────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// ── Session setup ─────────────────────────────────────────────
$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');

session_set_cookie_params([
    'lifetime' => 0,
    'path'     => '/quickshift/',
    'domain'   => '',
    'secure'   => $isHttps,
    'httponly' => true,
    'samesite' => $isHttps ? 'None' : 'Lax',
]);

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

// ── Load shared files ─────────────────────────────────────────
require_once __DIR__ . "/getConnection.php";

// ── Route to correct handler ──────────────────────────────────
$action = trim($_GET['action'] ?? '');

switch ($action) {

    // Auth
    case 'register':
        require_once __DIR__ . "/auth/registerUser.php";
        registerUser();
        break;

    case 'login':
        require_once __DIR__ . "/auth/loginUser.php";
        loginUser();
        break;

    case 'logout':
        require_once __DIR__ . "/auth/logoutUser.php";
        logoutUser();
        break;

    case 'me':
        require_once __DIR__ . "/auth/me.php";
        me();
        break;

    case 'updateProfile':
        require_once __DIR__ . "/auth/updateProfile.php";
        updateProfile();
        break;

    // Shifts
    case 'getShifts':
        require_once __DIR__ . "/shifts/getShifts.php";
        getShifts();
        break;

    case 'getShiftDetail':
        require_once __DIR__ . "/shifts/getShiftDetail.php";
        getShiftDetail();
        break;
    case 'getStudents':
        require_once __DIR__ . "/shifts/getStudents.php";
        getStudents();
        break;
    case 'postShift':
        require_once __DIR__ . "/shifts/postShift.php";
        postShift();
        break;

    case 'editShift':
        require_once __DIR__ . "/shifts/editShift.php";
        editShift();
        break;

    case 'deleteShift':
        require_once __DIR__ . "/shifts/deleteShift.php";
        deleteShift();
        break;

    // Requests
    case 'submitRequest':
        require_once __DIR__ . "/requests/submitRequest.php";
        submitRequest();
        break;

    case 'getMyRequests':
        require_once __DIR__ . "/requests/getMyRequests.php";
        getMyRequests();
        break;

    case 'getIncomingRequests':
        require_once __DIR__ . "/requests/getIncomingRequests.php";
        getIncomingRequests();
        break;

    case 'updateRequest':
        require_once __DIR__ . "/requests/updateRequest.php";
        updateRequest();
        break;

    case 'cancelRequest':
        require_once __DIR__ . "/requests/cancelRequest.php";
        cancelRequest();
        break;

    // Notifications
    case 'getNotifications':
        require_once __DIR__ . "/notifications/getNotifications.php";
        getNotifications();
        break;

    case 'markRead':
        require_once __DIR__ . "/notifications/markRead.php";
        markRead();
        break;

    case 'markAllRead':
        require_once __DIR__ . "/notifications/markAllRead.php";
        markAllRead();
        break;

    // Unknown action
    default:
        http_response_code(400);
        echo json_encode([
            "message"  => "Invalid action",
            "received" => $action,
        ]);
        exit();
}