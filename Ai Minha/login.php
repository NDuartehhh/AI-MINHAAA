<?php
// login.php — mock API (para testes locais)
header('Content-Type: application/json');

$action = $_GET['action'] ?? '';
$raw = file_get_contents('php://input');
$data = json_decode($raw, true) ?? [];

function resp($ok, $message = 'OK', $extra = []){
  echo json_encode(array_merge(['success'=>$ok, 'message'=>$message], $extra));
  exit;
}

if ($action === 'oauth') {
  $provider = $_GET['provider'] ?? 'provider';
  resp(true, "OAuth (demo) iniciado para $provider");
}

if ($action === 'login') {
  $email = strtolower(trim($data['email'] ?? ''));
  $pass = $data['password'] ?? '';

  if (strpos($email, '@') !== false && strlen($pass) >= 6) {
    resp(true, 'Login efetuado (demo)', ['token' => 'demo-token-123']);
  } else {
    resp(false, 'Credenciais inválidas (demo)');
  }
}

if ($action === 'signup') {
  $name = trim($data['name'] ?? '');
  $dob = $data['dob'] ?? '';
  $gmail = strtolower(trim($data['gmail'] ?? ''));
  $phone = trim($data['phone'] ?? '');
  $pass = $data['password'] ?? '';

  if (!$name || !$dob || !$gmail || !$phone || !$pass) {
    resp(false, 'Campos obrigatórios faltando');
  }
  if (!preg_match('/@gmail\\.com$/', $gmail)) {
    resp(false, 'O email precisa ser Gmail');
  }
  if (strlen($pass) < 6) {
    resp(false, 'A senha deve ter pelo menos 6 caracteres');
  }

  resp(true, 'Usuário criado (demo)', ['user' => [
    'name'=>$name, 'dob'=>$dob, 'gmail'=>$gmail, 'phone'=>$phone
  ]]);
}

resp(false, 'Ação desconhecida');
