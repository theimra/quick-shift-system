<?php
// backend/getConnection.php
// ─── Quick Shift – Database Connection ───────────────────────

function getConnection() {
    require __DIR__ . "/credentials.php";

    try {
        $connection = new PDO(
            "mysql:host=$host;dbname=$dbname;charset=utf8",
            $username,
            $password
        );
        $connection->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $connection->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        return $connection;

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["message" => "Database connection failed."]);
        exit();
    }
}