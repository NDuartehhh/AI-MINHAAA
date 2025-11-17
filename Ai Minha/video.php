<?php
// video.php — endpoint simples de teste
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['error' => 'Método não permitido']);
  exit;
}

$body = json_decode(file_get_contents('php://input'), true) ?: [];
$prompt = isset($body['prompt']) ? trim($body['prompt']) : '';

if ($prompt === '') {
  http_response_code(422);
  echo json_encode(['error' => 'Prompt vazio']);
  exit;
}

// aqui você chamaria o gerador de vídeo de verdade
echo json_encode([
  'status' => 'ok',
  'prompt' => $prompt,
  'job_id' => uniqid('vid_', true),
  // thumbnail fake
  'thumbnail' => 'https://images.unsplash.com/photo-1546436836-07a91091f160?q=60&w=600'
]);
