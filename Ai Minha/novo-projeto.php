<?php
header('Content-Type: application/json; charset=utf-8');

$response = [
  'ok' => true,
  'prompt' => isset($_POST['prompt']) ? trim($_POST['prompt']) : '',
  'mode' => 'Automático'
];

if (!empty($_FILES['file']['name'])) {
  $response['file'] = [
    'name' => $_FILES['file']['name'],
    'size' => $_FILES['file']['size'],
    'type' => $_FILES['file']['type']
  ];
}

echo json_encode($response);
