<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');

$body = file_get_contents('php://input');
$payload = json_decode($body, true);

$response = [
  'ok' => true,
  'received' => $payload,
  'message' => 'Endpoint de demonstração: aqui você pode integrar com sua API/queue.'
];

echo json_encode($response);
