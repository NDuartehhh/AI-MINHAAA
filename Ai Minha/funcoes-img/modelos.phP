<?php
// Endpoint de exemplo (mock). Você pode trocar por consulta real.
 Retorna uma lista simples de modelos por tipo (?type=image|video|legacy)
header('Content-Type: application/json; charset=utf-8');
$type = $_GET['type'] ?? 'image';

$data = [
  'image' => [
    ['name' => 'Lucid Origin', 'tags' => ['new','image'], 'desc' => 'Excellent prompt adherence and text rendering for HD output.'],
    ['name' => 'Seedream 4.0', 'tags' => ['new','image'], 'desc' => 'Ultra-high 4K generation with artistic style.'],
    ['name' => 'Nano Banana', 'tags' => ['new','image'], 'desc' => 'Context-aware edits; consistent visuals.'],
  ],
  'video' => [
    ['name' => 'Hailuo 2.3', 'tags' => ['new','video'], 'desc' => 'High-quality video with style execution.'],
    ['name' => 'Sora 2 Pro', 'tags' => ['new','video'], 'desc' => 'Cinematic sequences with refined motion.'],
    ['name' => 'Veo 3.1', 'tags' => ['video'], 'desc' => 'Sharper start/end frames.'],
  ],
  'legacy' => [
    ['name' => 'Anime'], ['name' => 'Cinematic Kino'], ['name' => 'Concept Art'],
    ['name' => 'Graphic Design'], ['name' => 'Illustrative Albedo'], ['name' => 'Stock Photography'],
  ],
];

echo json_encode([
  'type' => $type,
  'items'=> $data[$type] ?? [],
], JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
