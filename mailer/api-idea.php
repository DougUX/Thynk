<?php
/**
 * THYNK Lab "Send your idea" mailer: its own endpoint, separate from the
 * contact form (api-contact.php), so a drawing can never be delivered as a
 * plain contact message. Every request must carry a drawing.
 *
 * Generated from api-contact.php with the idea branch forced on; keep the two
 * in step if the email design changes.
 *
 * (Shared notes from the contact mailer follow.)
 * THYNK contact form mailer (primary delivery route).
 *
 * Sends two emails, both styled in the site's brutalist black / thynkGreen theme:
 *   1. The inquiry to the studio inbox, subject "Message from THYNK".
 *   2. A confirmation to the visitor.
 *
 * The confirmation deliberately does NOT repeat the visitor's message text, so
 * the form can't be abused to send arbitrary content to arbitrary addresses.
 * A per-IP rate limit and a honeypot field keep bots out.
 *
 * kind = "idea" comes from the "Draw your idea" pad on /lab: the visitor's
 * drawing (a JPEG or PNG data URL, max ~3 MB) is shown inline in the studio
 * email and attached; the note is optional. The visitor's confirmation never
 * includes the drawing.
 */
header('Content-Type: application/json; charset=UTF-8');

// CORS: the site itself is served by Vercel (www.thynk.uk), while this mailer
// stays on the cPanel host at mailer.thynk.uk. Only THYNK's own origins may call it.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed = preg_match(
  '#^https://((www\.)?thynk\.uk|thynk(-[a-z0-9-]+)?\.vercel\.app)$#i',
  $origin
);
if ($allowed) {
  header('Access-Control-Allow-Origin: ' . $origin);
  header('Vary: Origin');
  header('Access-Control-Allow-Methods: POST, OPTIONS');
  header('Access-Control-Allow-Headers: Content-Type, Accept');
  header('Access-Control-Max-Age: 86400');
}
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
  http_response_code($allowed ? 204 : 403);
  exit;
}

const STUDIO_INBOX = 'doug@thynk.uk';
const FROM_ADDRESS = 'doug@thynk.uk';
const FROM_NAME    = 'THYNK Studio';
const SITE_URL     = 'https://www.thynk.uk';
const RATE_LIMIT   = 5;     // submissions…
const RATE_WINDOW  = 3600;  // …per hour, per IP

function respond($code, $payload) {
  http_response_code($code);
  echo json_encode($payload);
  exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  respond(405, ['ok' => false, 'error' => 'Method not allowed']);
}

$data = json_decode(file_get_contents('php://input'), true);
if (!is_array($data)) {
  $data = $_POST;
}

// Silent honeypot: pretend it worked.
if (!empty($data['_gotcha'])) {
  respond(200, ['ok' => true]);
}

$clean = function ($str, $max = 200) {
  $str = trim(preg_replace("/[\r\n\t]+/", ' ', (string)$str));
  return function_exists('mb_substr') ? mb_substr($str, 0, $max) : substr($str, 0, $max);
};

$name     = $clean($data['name'] ?? '', 120);
$email    = $clean($data['email'] ?? '', 254);
$company  = $clean($data['company'] ?? '', 160);
$message  = trim((string)($data['message'] ?? ''));
$message  = function_exists('mb_substr') ? mb_substr($message, 0, 8000) : substr($message, 0, 8000);
$services = isset($data['services']) && is_array($data['services'])
  ? implode(', ', array_map(function ($s) use ($clean) { return $clean($s, 60); }, array_slice($data['services'], 0, 10)))
  : $clean($data['services'] ?? '', 300);

$isIdea  = true; // this endpoint only takes Lab drawings
$drawing = null;
if ($isIdea) {
  if ($name === '') $name = 'Lab visitor';
  $raw = (string)($data['drawing'] ?? '');
  if (!preg_match('#^data:image/(jpeg|png);base64,([A-Za-z0-9+/=\s]+)$#', $raw, $m)) {
    respond(400, ['ok' => false, 'error' => 'The drawing did not come through. Please try again.']);
  }
  $bin = base64_decode($m[2], true);
  $isJpeg = $bin !== false && substr($bin, 0, 3) === "\xFF\xD8\xFF";
  $isPng  = $bin !== false && substr($bin, 0, 8) === "\x89PNG\r\n\x1A\n";
  if (!$bin || strlen($bin) > 3 * 1024 * 1024 || !($isJpeg || $isPng)) {
    respond(400, ['ok' => false, 'error' => 'The drawing did not come through. Please try again.']);
  }
  $drawing = [
    'data' => $bin,
    'mime' => $isPng ? 'image/png' : 'image/jpeg',
    'name' => 'thynk-idea-' . gmdate('Ymd-His') . ($isPng ? '.png' : '.jpg'),
    'cid'  => 'idea_' . bin2hex(random_bytes(8)) . '@thynk.uk',
  ];
}

if ($name === '' || $email === '' || ($message === '' && !$isIdea)) {
  respond(400, ['ok' => false, 'error' => 'Please fill in your name, email, and message.']);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
  respond(400, ['ok' => false, 'error' => 'Please enter a valid email address.']);
}

// Per-IP rate limit (file based, works on shared hosting).
$ip      = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rlFile  = sys_get_temp_dir() . '/thynk_idea_' . hash('sha256', $ip);
$now     = time();
$hits    = [];
if (is_readable($rlFile)) {
  $hits = array_filter(array_map('intval', explode(',', (string)@file_get_contents($rlFile))), function ($t) use ($now) {
    return $t > $now - RATE_WINDOW;
  });
}
if (count($hits) >= RATE_LIMIT) {
  respond(429, ['ok' => false, 'error' => 'Too many messages. Please try again later, or email us directly.']);
}
$hits[] = $now;
@file_put_contents($rlFile, implode(',', $hits), LOCK_EX);

$h = function ($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); };

/* ── Shared email shell: black page, white hard borders, thynkGreen accent ── */
function thynk_email_shell($preheader, $eyebrow, $headline, $innerHtml) {
  $font = "Futura,'Century Gothic','Trebuchet MS',Arial,sans-serif";
  $mono = "'Courier New',Courier,monospace";
  $site = SITE_URL;
  $year = gmdate('Y');
  return <<<HTML
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>{$headline}</title>
</head>
<body style="margin:0;padding:0;background:#000000;color:#FFFFFF;-webkit-text-size-adjust:100%;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background:#000000;">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;border:2px solid #FFFFFF;background:#000000;">
    <!-- Masthead -->
    <tr>
      <td style="padding:22px 28px;border-bottom:2px solid #FFFFFF;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td style="font-family:{$font};font-size:20px;font-weight:bold;letter-spacing:6px;color:#FFFFFF;">THYNK<span style="color:#03FFD1;">.</span></td>
          <td align="right" style="font-family:{$mono};font-size:11px;letter-spacing:2px;color:#03FFD1;text-transform:uppercase;">{$eyebrow}</td>
        </tr></table>
      </td>
    </tr>
    <!-- Headline block -->
    <tr>
      <td bgcolor="#03FFD1" style="background:#03FFD1;padding:28px;border-bottom:2px solid #FFFFFF;">
        <div style="font-family:{$font};font-size:38px;line-height:40px;font-weight:bold;color:#000000;text-transform:uppercase;letter-spacing:-0.5px;">{$headline}</div>
      </td>
    </tr>
    <!-- Body -->
    <tr><td style="padding:0;">{$innerHtml}</td></tr>
    <!-- Footer -->
    <tr>
      <td style="padding:18px 28px;border-top:2px solid #FFFFFF;font-family:{$mono};font-size:11px;letter-spacing:1px;color:#BFBFBF;text-transform:uppercase;">
        <a href="{$site}" style="color:#03FFD1;text-decoration:none;">thynk.uk</a> &nbsp;/&nbsp; London &middot; International &nbsp;/&nbsp; &copy; {$year}
      </td>
    </tr>
  </table>
</td></tr>
</table>
</body>
</html>
HTML;
}

/**
 * Bulletproof button: a one-cell table with bgcolor plus an inline-block link.
 * The fill is black and the label/border are thynkGreen, so the text stays
 * readable even when a client (Apple Mail, Gmail dark mode, a Junk-folder view)
 * drops or inverts the background colour. A white or green fill with black text
 * rendered as an empty black box in Apple Mail.
 */
function thynk_button($href, $label) {
  $font = "Futura,'Century Gothic','Trebuchet MS',Arial,sans-serif";
  $style = "display:inline-block;padding:14px 22px;font-family:{$font};font-size:13px;line-height:16px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;text-decoration:none;color:#03FFD1;background:#000000;border:2px solid #03FFD1;";
  return '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>'
       . '<td bgcolor="#000000" style="background:#000000;border:0;">'
       . '<a href="' . $href . '" target="_blank" style="' . $style . '"><span style="color:#03FFD1;">' . $label . '</span></a>'
       . '</td></tr></table>';
}

function thynk_row($label, $valueHtml, $last = false) {
  $font = "Futura,'Century Gothic','Trebuchet MS',Arial,sans-serif";
  $mono = "'Courier New',Courier,monospace";
  $border = $last ? '' : 'border-bottom:2px solid #333333;';
  return "<tr><td width=\"150\" valign=\"top\" style=\"padding:16px 28px;{$border}font-family:{$mono};font-size:11px;letter-spacing:2px;color:#BFBFBF;text-transform:uppercase;\">{$label}</td>"
       . "<td valign=\"top\" style=\"padding:16px 28px 16px 0;{$border}font-family:{$font};font-size:16px;line-height:24px;color:#FFFFFF;\">{$valueHtml}</td></tr>";
}

/**
 * RFC 5322 address with a safely encoded display name. A bare `test <a@b>`
 * breaks on names with commas, quotes or accents and some clients show only
 * the name; an encoded, quoted name always resolves to the real address.
 */
function thynk_address($name, $email) {
  $name = trim(preg_replace('/[\r\n"<>]+/', ' ', (string)$name));
  if ($name === '') return $email;
  $encoded = preg_match('/[^\x20-\x7E]/', $name)
    ? '=?UTF-8?B?' . base64_encode($name) . '?='
    : '"' . addcslashes($name, '\\') . '"';
  return $encoded . ' <' . $email . '>';
}

function thynk_send($to, $subject, $html, $text, $replyTo = null, $image = null) {
  $boundary = 'thynk_' . bin2hex(random_bytes(12));
  $outer = 'thynk_rel_' . bin2hex(random_bytes(12));
  $mixed = 'thynk_mix_' . bin2hex(random_bytes(12));
  $domain = substr(strrchr(FROM_ADDRESS, '@'), 1);
  $headers = [
    'MIME-Version: 1.0',
    $image
      ? 'Content-Type: multipart/mixed; boundary="' . $mixed . '"'
      : 'Content-Type: multipart/alternative; boundary="' . $boundary . '"',
    'From: ' . thynk_address(FROM_NAME, FROM_ADDRESS),
    'Date: ' . date('r'),
    'Message-ID: <' . bin2hex(random_bytes(16)) . '@' . $domain . '>',
  ];
  if ($replyTo) $headers[] = 'Reply-To: ' . $replyTo;

  $body  = "--{$boundary}\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
         . chunk_split(base64_encode($text)) . "\r\n";
  $body .= "--{$boundary}\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
         . chunk_split(base64_encode($html)) . "\r\n";
  $body .= "--{$boundary}--\r\n";

  // With an image: belt and braces, because some mail apps drop or hide
  // inline (cid:) pictures. multipart/mixed holds
  //   1. multipart/related: the text/html pair + the picture the HTML shows
  //      through cid:, and
  //   2. the same picture again as a plain attachment, which every client
  //      lists and lets you open or save.
  if ($image) {
    $b64 = chunk_split(base64_encode($image['data']));
    $related = "--{$outer}\r\nContent-Type: multipart/alternative; boundary=\"{$boundary}\"\r\n\r\n" . $body . "\r\n"
             . "--{$outer}\r\nContent-Type: {$image['mime']}\r\n"
             . "Content-Transfer-Encoding: base64\r\n"
             . "Content-ID: <{$image['cid']}>\r\n"
             . "Content-Disposition: inline\r\n\r\n"
             . $b64 . "\r\n"
             . "--{$outer}--\r\n";
    $body = "--{$mixed}\r\nContent-Type: multipart/related; type=\"multipart/alternative\"; boundary=\"{$outer}\"\r\n\r\n" . $related . "\r\n"
          . "--{$mixed}\r\nContent-Type: {$image['mime']}; name=\"{$image['name']}\"\r\n"
          . "Content-Transfer-Encoding: base64\r\n"
          . "Content-Disposition: attachment; filename=\"{$image['name']}\"\r\n\r\n"
          . $b64 . "\r\n"
          . "--{$mixed}--\r\n";
  }

  $encSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
  $hdr = implode("\r\n", $headers);
  $ok = @mail($to, $encSubject, $body, $hdr, '-f' . FROM_ADDRESS);
  if (!$ok) $ok = @mail($to, $encSubject, $body, $hdr);
  return $ok;
}

$sentAt   = gmdate('d M Y, H:i') . ' UTC';
$mailto   = 'mailto:' . rawurlencode($email) . '?subject=' . rawurlencode('Re: your message to THYNK');

/* ── 1. Inquiry to the studio ─────────────────────────────────────────── */
$rows  = thynk_row('Name', $h($name));
$rows .= thynk_row('Email', '<a href="mailto:' . $h($email) . '" style="color:#03FFD1;text-decoration:none;">' . $h($email) . '</a>');
$rows .= thynk_row('Company', $company !== '' ? $h($company) : '<span style="color:#808080;">&mdash;</span>');
$rows .= thynk_row('Interested in', $services !== '' ? $h($services) : '<span style="color:#808080;">&mdash;</span>', true);

$studioInner =
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' . $rows . '</table>'
  . '<div style="border-top:2px solid #FFFFFF;padding:24px 28px;">'
  .   '<div style="font-family:\'Courier New\',Courier,monospace;font-size:11px;letter-spacing:2px;color:#03FFD1;text-transform:uppercase;margin-bottom:12px;">/ The project</div>'
  .   '<div style="font-family:Futura,\'Century Gothic\',\'Trebuchet MS\',Arial,sans-serif;font-size:16px;line-height:26px;color:#FFFFFF;">' . nl2br($h($message)) . '</div>'
  . '</div>'
  . '<div style="padding:0 28px 28px;">'
  .   thynk_button($h($mailto), 'Reply to ' . $h($name) . ' &rarr;')
  .   '<div style="margin-top:14px;font-family:\'Courier New\',Courier,monospace;font-size:11px;color:#BFBFBF;">Received ' . $h($sentAt) . ' via thynk.uk/contact</div>'
  . '</div>';

$studioHtml = thynk_email_shell(
  $h("New inquiry from {$name}"),
  'New inquiry',
  'Message<br>from ' . $h($name) . '.',
  $studioInner
);
$studioText = implode("\r\n", [
  'MESSAGE FROM THYNK — new inquiry via thynk.uk/contact',
  '------------------------------------------------------------',
  'Name:          ' . $name,
  'Email:         ' . $email,
  'Company:       ' . ($company !== '' ? $company : '-'),
  'Interested in: ' . ($services !== '' ? $services : '-'),
  '------------------------------------------------------------',
  '',
  $message,
  '',
  'Received ' . $sentAt,
]);

if ($isIdea) {
  $ideaInner =
    '<div style="border-bottom:2px solid #FFFFFF;">'
    .   '<img src="cid:' . $drawing['cid'] . '" alt="Drawing from ' . $h($name) . '" width="600" style="display:block;width:100%;max-width:600px;height:auto;border:0;">'
    . '</div>'
    . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">'
    .   thynk_row('Name', $h($name))
    .   thynk_row('Email', '<a href="mailto:' . $h($email) . '" style="color:#03FFD1;text-decoration:none;">' . $h($email) . '</a>')
    .   thynk_row('Their words', $message !== '' ? nl2br($h($message)) : '<span style="color:#808080;">&mdash;</span>', true)
    . '</table>'
    . '<div style="padding:24px 28px 28px;border-top:2px solid #FFFFFF;">'
    .   thynk_button($h('mailto:' . rawurlencode($email) . '?subject=' . rawurlencode('Re: your idea for THYNK')), 'Reply to ' . $h($name) . ' &rarr;')
    .   '<div style="margin-top:14px;font-family:\'Courier New\',Courier,monospace;font-size:11px;color:#BFBFBF;">Drawn ' . $h($sentAt) . ' on thynk.uk/lab. The drawing is attached too.</div>'
    . '</div>';
  $studioHtml = thynk_email_shell(
    $h("{$name} drew you an idea"),
    'Lab idea',
    'An idea<br>from ' . $h($name) . '.',
    $ideaInner
  );
  $studioText = implode("\r\n", [
    'IDEA FROM THYNK LAB — drawn on thynk.uk/lab (drawing attached)',
    '------------------------------------------------------------',
    'Name:  ' . $name,
    'Email: ' . $email,
    '------------------------------------------------------------',
    '',
    $message !== '' ? $message : '(no words, just the drawing)',
    '',
    'Received ' . $sentAt,
  ]);
  $sent = thynk_send(STUDIO_INBOX, 'Idea from THYNK Lab', $studioHtml, $studioText, thynk_address($name, $email), $drawing);
} else {
  $sent = thynk_send(STUDIO_INBOX, 'Message from THYNK', $studioHtml, $studioText, thynk_address($name, $email));
}

if (!$sent) {
  respond(500, ['ok' => false, 'error' => 'Server mail delivery failed.']);
}

/* ── 2. Confirmation to the visitor ───────────────────────────────────── */
$first = $h(preg_split('/\s+/', $name)[0]);
$confirmInner =
  '<div style="padding:28px;font-family:Futura,\'Century Gothic\',\'Trebuchet MS\',Arial,sans-serif;font-size:17px;line-height:27px;color:#FFFFFF;">'
  .   '<p style="margin:0 0 18px;">Hi ' . $first . ',</p>'
  .   '<p style="margin:0 0 18px;">' . ($isIdea
        ? 'Thanks for the drawing. Your idea is on the studio desk now, and we&rsquo;ll get back to you within 1&ndash;2 business days.'
        : 'Thanks for getting in touch. Your message reached the THYNK studio, and a member of the team will reply within 1&ndash;2 business days.') . '</p>'
  .   '<p style="margin:0;color:#BFBFBF;">If anything is urgent, just reply to this email.</p>'
  . '</div>'
  . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:2px solid #FFFFFF;">'
  .   thynk_row('Sent', $h($sentAt))
  .   ($isIdea
        ? thynk_row('From', 'The Lab drawing pad', true)
        : thynk_row('Interested in', $services !== '' ? $h($services) : '<span style="color:#808080;">&mdash;</span>', true))
  . '</table>'
  . '<div style="padding:24px 28px 28px;border-top:2px solid #FFFFFF;">'
  .   thynk_button(SITE_URL . '/work/', 'See our work &rarr;')
  . '</div>';

$confirmHtml = thynk_email_shell(
  'We received your message. We will reply within 1-2 business days.',
  'Received',
  $isIdea ? 'Idea<br>received.' : 'Message<br>received.',
  $confirmInner
);
$confirmText = implode("\r\n", [
  'Hi ' . preg_split('/\s+/', $name)[0] . ',',
  '',
  $isIdea
    ? 'Thanks for the drawing. Your idea is on the studio desk now, and we will get back to you within 1-2 business days.'
    : 'Thanks for getting in touch. Your message reached the THYNK studio, and a member of the team will reply within 1-2 business days.',
  '',
  'If anything is urgent, just reply to this email.',
  '',
  '— THYNK',
  SITE_URL,
]);

// Best effort: the inquiry is already delivered, so a failed confirmation
// must not turn into an error for the visitor.
thynk_send($email, $isIdea ? 'We got your idea — THYNK' : 'We received your message — THYNK', $confirmHtml, $confirmText, thynk_address(FROM_NAME, FROM_ADDRESS));

respond(200, ['ok' => true]);
