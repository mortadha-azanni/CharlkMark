<?php
// /v2/api/ocr.php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$env_file = __DIR__ . '/../.env';
if (!file_exists($env_file)) {
    http_response_code(500);
    echo json_encode(['error' => '.env file is missing.']);
    exit();
}

$env = parse_ini_file($env_file);
$gemini_api_key = $env['GEMINI_API_KEY'] ?? '';

if (empty($gemini_api_key) || $gemini_api_key === 'YOUR_GEMINI_API_KEY_HERE') {
    http_response_code(500);
    echo json_encode(['error' => 'Gemini API key is not configured in .env.']);
    exit();
}

// Get the posted data
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!isset($data['image'])) {
    http_response_code(400);
    echo json_encode(['error' => 'No image data provided.']);
    exit();
}

// Extract base64 and mime type
$image_data = $data['image'];
$matches = [];
if (preg_match('/^data:(image\/[^;]+);base64,(.+)$/', $image_data, $matches)) {
    $mime_type = $matches[1];
    $base64_image = $matches[2];
} else {
    // Attempt fallback if just pure base64
    $mime_type = 'image/jpeg';
    $base64_image = $image_data;
}

// Prepare Gemini Request - Use the reliable gemini-flash-lite-latest endpoint. 
$gemini_url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=' . $gemini_api_key;

$prompt = 'Analyze this image containing handwritten notes on a blackboard or paper. Extract all the text you can read and format it correctly as Markdown. If there are headers, lists, or code, please format them appropriately using markdown syntax. Only return the extracted markdown text without any additional chat or explanation.';

$payload = [
    'contents' => [
        [
            'parts' => [
                [
                    'text' => $prompt
                ],
                [
                    'inline_data' => [
                        'mime_type' => $mime_type,
                        'data' => $base64_image
                    ]
                ]
            ]
        ]
    ],
    'generationConfig' => [
        'temperature' => 0.2, // low temp for accurate extraction
        'maxOutputTokens' => 8192
    ]
];

$ch = curl_init($gemini_url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json'
]);

$response = curl_exec($ch);
$curl_error = curl_error($ch);
$http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($response === false || $http_code !== 200) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Failed to communicate with Gemini API.', 
        'http_code' => $http_code,
        'curl_error' => $curl_error,
        'response_text' => $response,
        'details' => $response ? json_decode($response) : null
    ]);
    exit();
}

$response_data = json_decode($response, true);

// Extract the text from the response safely
$extracted_text = '';
if (isset($response_data['candidates'][0]['content']['parts'][0]['text'])) {
    $extracted_text = $response_data['candidates'][0]['content']['parts'][0]['text'];
} elseif (isset($response_data['candidates'][0]['finishReason']) && $response_data['candidates'][0]['finishReason'] === 'STOP') {
    // Sometimes it returns nothing if it sees just a blank image, or it refuses.
    $extracted_text = "No readable text was found in the image by the AI.";
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Unexpected response format from Gemini.', 'raw' => $response_data]);
    exit();
}

echo json_encode(['text' => $extracted_text]);
?>