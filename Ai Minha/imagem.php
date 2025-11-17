<?php
// imagem.php — robusto, com diagnóstico e fallback.
// Rode por um servidor PHP: php -S localhost:8000
// NUNCA exponha esta chave a clientes ou repositórios públicos.

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}
header('Content-Type: application/json; charset=utf-8');

function json_out($arr, $code = 200) {
  http_response_code($code);
  echo json_encode($arr, JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE);
  exit;
}

try {
  // === CONFIG ==========================================
  $LEONARDO_API_KEY = 'WeQbrzrKnWkfaBpQUitTpbmMjZYKUuktxgbAMGteaAf04OdzfF5PTA3l';
  $USE_FALLBACK_ONLY = false; // coloque true para testar o front sem chamar a Leonardo
  $TIMEOUT_SEC = 75;
  // ======================================================

  // Segurança básica
  if (!$LEONARDO_API_KEY && !$USE_FALLBACK_ONLY) {
    json_out(['error'=>'Missing API key','step'=>'config','hint'=>'Defina $LEONARDO_API_KEY no imagem.php.'], 500);
  }

  $raw = file_get_contents('php://input') ?: '{}';
  $data = json_decode($raw, true);
  $prompt = trim($data['prompt'] ?? '');

  if ($prompt === '') {
    json_out(['error'=>'Prompt vazio','step'=>'input','hint'=>'Envie { "prompt": "..." } no corpo JSON.'], 400);
  }

  // TESTE rápido: não chama Leonardo, volta Pollinations
  if ($USE_FALLBACK_ONLY) {
    $poll = 'https://image.pollinations.ai/prompt/' . rawurlencode($prompt) . '?cb=' . time();
    json_out(['image'=>$poll, 'note'=>'fallback_only'], 200);
  }

  // ======= Leonardo: criar geração =======
  $createPayload = [
    'prompt'     => $prompt,
    'width'      => 1024,
    'height'     => 1024,
    'num_images' => 1,
    // 'modelId' => 'opcional-uuid-modelo', // se quiser travar um modelo específico
  ];

  $createRes = http_json('https://cloud.leonardo.ai/api/rest/v1/generations', 'POST', $createPayload, $LEONARDO_API_KEY);
  if ($createRes['http'] < 200 || $createRes['http'] >= 300) {
    // Falha na criação -> fallback
    $poll = 'https://image.pollinations.ai/prompt/' . rawurlencode($prompt) . '?cb=' . time();
    json_out([
      'image' => $poll,
      'warning' => 'leonardo_create_failed',
      'detail' => [
        'http' => $createRes['http'],
        'body' => truncate($createRes['body'])
      ],
      'hint' => 'Verifique se a sua chave é válida e se o endpoint está acessível do seu servidor.'
    ], 200);
  }

  $createBody = json_decode($createRes['body'], true);
  $genId = $createBody['sdGenerationJob']['generationId'] ?? null;
  if (!$genId) {
    $poll = 'https://image.pollinations.ai/prompt/' . rawurlencode($prompt) . '?cb=' . time();
    json_out([
      'image' => $poll,
      'warning' => 'no_generation_id',
      'detail' => truncate($createRes['body']),
      'hint' => 'A API mudou o formato? Confira o JSON de resposta do POST /generations.'
    ], 200);
  }

  // ======= Leonardo: polling =======
  $deadline = time() + $TIMEOUT_SEC;
  $imageUrl = null;
  $lastPoll = null;

  while (time() < $deadline) {
    usleep(1500000); // 1.5s
    $pollRes = http_json("https://cloud.leonardo.ai/api/rest/v1/generations/$genId", 'GET', null, $LEONARDO_API_KEY);
    $lastPoll = $pollRes;

    if ($pollRes['http'] >= 200 && $pollRes['http'] < 300) {
      $pj = json_decode($pollRes['body'], true);
      if (isset($pj['generations_by_pk']['generated_images'][0]['url'])) {
        $imageUrl = $pj['generations_by_pk']['generated_images'][0]['url'];
        break;
      }
      if (isset($pj['generated_images'][0]['url'])) { // outro formato possível
        $imageUrl = $pj['generated_images'][0]['url'];
        break;
      }
    }
  }

  if ($imageUrl) {
    json_out(['image' => $imageUrl], 200);
  } else {
    // Timeout ou sem URL -> fallback
    $poll = 'https://image.pollinations.ai/prompt/' . rawurlencode($prompt) . '?cb=' . time();
    json_out([
      'image' => $poll,
      'warning' => 'timeout_or_no_url',
      'lastPoll' => [
        'http' => $lastPoll['http'] ?? null,
        'body' => truncate($lastPoll['body'] ?? '')
      ],
      'hint' => 'Pode ser fila da Leonardo, bloqueio de rede do host ou mudança no schema de resposta.'
    ], 200);
  }

} catch (Throwable $e) {
  $poll = 'https://image.pollinations.ai/prompt/' . rawurlencode('beautiful vivid illustration') . '?cb=' . time();
  json_out([
    'image' => $poll,
    'error' => 'exception',
    'detail' => $e->getMessage()
  ], 200);
}

// --------- Helpers ---------

function http_json($url, $method = 'GET', $payload = null, $apiKey = null) {
  $headers = [
    'Accept: application/json',
    'Content-Type: application/json'
  ];
  if ($apiKey) $headers[] = 'Authorization: Bearer ' . $apiKey;

  $body = $payload ? json_encode($payload) : null;

  // Preferência: cURL
  if (function_exists('curl_init')) {
    $ch = curl_init($url);
    $opts = [
      CURLOPT_RETURNTRANSFER => true,
      CURLOPT_HTTPHEADER     => $headers,
      CURLOPT_TIMEOUT        => 60,
    ];
    if (strtoupper($method) === 'POST') {
      $opts[CURLOPT_POST] = true;
      $opts[CURLOPT_POSTFIELDS] = $body;
    }
    curl_setopt_array($ch, $opts);
    $resBody = curl_exec($ch);
    $http    = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    if ($resBody === false && $http === 0) {
      $err = curl_error($ch);
      curl_close($ch);
      return ['http'=>0, 'body'=>"cURL error: $err"];
    }
    curl_close($ch);
    return ['http'=>$http, 'body'=>$resBody];
  }

  // Fallback sem cURL
  $ctx = stream_context_create([
    'http' => [
      'method'  => $method,
      'header'  => implode("\r\n", $headers),
      'content' => $body ?? '',
      'timeout' => 60
    ]
  ]);
  $resBody = @file_get_contents($url, false, $ctx);
  $http = 0;
  if (isset($http_response_header) && is_array($http_response_header)) {
    foreach ($http_response_header as $h) {
      if (preg_match('#^HTTP/\S+\s+(\d{3})#', $h, $m)) {
        $http = (int)$m[1]; break;
      }
    }
  }
  if ($resBody === false) $resBody = 'file_get_contents error or blocked';
  return ['http'=>$http, 'body'=>$resBody];
}

function truncate($s, $max=500) {
  $s = (string)$s;
  return (strlen($s) > $max) ? (substr($s,0,$max).'…') : $s;
}
