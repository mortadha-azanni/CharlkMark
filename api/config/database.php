<?php

$env_file = __DIR__ . '/../../.env';
$env = [];
if (file_exists($env_file)) {
    $env = parse_ini_file($env_file);
}

$host = $env['DB_HOST'] ?? 'localhost';
$port = $env['DB_PORT'] ?? '5432';
$db_name = $env['DB_NAME'] ?? 'chalkmark';
$username = $env['DB_USER'] ?? 'postgres';
$password = $env['DB_PASS'] ?? 'postgres';

try {
    $dsn = "pgsql:host={$host};port={$port};dbname={$db_name}";
    $conn = new PDO($dsn, $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false
    ]);
} catch(PDOException $exception) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(["error" => "Database connection error: " . $exception->getMessage()]);
    exit();
}
?>