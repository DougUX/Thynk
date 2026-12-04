<?php
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
  exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
  $data = $_POST;
}

// Silent honeypot spam check
if (!empty($data['_gotcha'])) {
  echo json_encode(['ok' => true]);
  exit;
}

$cleanHeader = function ($str) {
  return trim(preg_replace("/[\r\n]+/", ' ', (string)$str));
};

$name     = $cleanHeader($data['name'] ?? '');
$email    = $cleanHeader($data['email'] ?? '');
$company  = $cleanHeader($data['company'] ?? '');
$message  = trim((string)($data['message'] ?? ''));
$services = isset($data['services']) && is_array($data['services'])
  ? implode(', ', array_map($cleanHeader, $data['services']))
  : $cleanHeader($data['services'] ?? '');

if ($name === '' || $email === '' || $message === '') {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'Please fill in your name, email, and message.']);
  exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'Please enter a valid email address.']);
  exit;
}

$to = 'hi2doug@gmail.com';
$subject = 'New THYNK Project Inquiry — ' . $name;

$bodyLines = [
  'New project inquiry submitted via thynk.uk',
  '------------------------------------------------------------',
  'Name:      ' . $name,
  'Email:     ' . $email,
  'Company:   ' . ($company !== '' ? $company : 'Not provided'),
  'Services:  ' . ($services !== '' ? $services : 'Not specified'),
  '------------------------------------------------------------',
  '',
  'Project Details:',
  $message,
  '',
  '------------------------------------------------------------',
  'Sent: ' . gmdate('Y-m-d H:i:s') . ' UTC',
];
$body = implode("\r\n", $bodyLines);

$headers = [
  'MIME-Version: 1.0',
  'Content-Type: text/plain; charset=UTF-8',
  'From: THYNK Studio <hi2doug@thynk.uk>',
  'Reply-To: ' . $name . ' <' . $email . '>',
  'X-Mailer: THYNK-Contact-Form',
];

$sent = @mail($to, $subject, $body, implode("\r\n", $headers), '-fhi2doug@thynk.uk');
if (!$sent) {
  $sent = @mail($to, $subject, $body, implode("\r\n", $headers));
}

if ($sent) {
  echo json_encode(['ok' => true]);
} else {
  http_response_code(500);
  echo json_encode(['ok' => false, 'error' => 'Server mail delivery failed.']);
}
