<?php
header('Content-Type: application/json; charset=utf-8');

$baseDir = __DIR__;
$imgDir  = $baseDir . '/assets/gallery';
$baseUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https://' : 'http://')
         . $_SERVER['HTTP_HOST']
         . rtrim(dirname($_SERVER['SCRIPT_NAME']), '/\\');

$exts = ['jpg','jpeg','png','webp','gif','mp4','webm','ogg'];
$images = [];

/* 1) tenta metadata.json com objetos ricos */
$metaFile = $imgDir . '/metadata.json';
if (is_file($metaFile)) {
  $json = json_decode(file_get_contents($metaFile), true);
  if (is_array($json)) {
    foreach ($json as $entry) {
      if (isset($entry['src'])) {
        // se src for relativo, prefixa
        $src = $entry['src'];
        if (!preg_match('~^https?://~i', $src)) {
          $src = $baseUrl . '/assets/gallery/' . ltrim($src, '/');
        }
        $entry['src'] = $src;
        $images[] = $entry;
      }
    }
  }
}

/* 2) se não houver metadata, lista arquivos da pasta */
if (empty($images) && is_dir($imgDir)) {
  foreach (scandir($imgDir) as $f) {
    if ($f === '.' || $f === '..') continue;
    $path = $imgDir . '/' . $f;
    if (is_file($path)) {
      $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
      if (in_array($ext, $exts, true)) {
        $images[] = [
          'src'     => $baseUrl . '/assets/gallery/' . rawurlencode($f),
          'creator' => 'Creator',
          'likes'   => 0,
          'prompt'  => '',
          'type'    => in_array($ext, ['mp4','webm','ogg']) ? 'video' : 'image'
        ];
      }
    }
  }
}

echo json_encode(['images' => $images], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
