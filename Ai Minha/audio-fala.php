<?php
// Stub simples para demonstrar integração. Retorna JSON com uma URL fictícia.
// Em produção, integre aqui com seu provedor TTS e sirva o arquivo gerado.

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');

$input = file_get_contents('php://input');
$data = json_decode($input, true);

$text = isset($data['text']) ? trim($data['text']) : '';
if ($text === '') {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'Texto vazio']);
  exit;
}

// Apenas ecoa os parâmetros e retorna uma URL de áudio estática
$response = [
  'ok' => true,
  'voice' => $data['voice'] ?? 'Rachel',
  'model' => $data['model'] ?? 'Eleven Multilingual v2',
  'speed' => intval($data['speed'] ?? 50),
  'stability' => intval($data['stability'] ?? 65),
  'similarity' => intval($data['similarity'] ?? 75),
  'style' => intval($data['style'] ?? 10),
  'loudness' => !!($data['loudness'] ?? true),

  // Troque por um arquivo gerado de verdade quando integrar
  'audio_url' => 'media/tts-sample.mp3'
];

echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
