#!/bin/bash
# Upload only the contact-form mailer (mailer/api-contact.php) to the Namecheap
# host that serves mailer.thynk.uk. The website itself is on Vercel, so this is
# the only file that still needs FTP after a change to the mailer.
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
ENV_FILE="$DIR/../.env.deploy"
[ -f "$ENV_FILE" ] || { echo "Missing $ENV_FILE (FTP_HOST, FTP_USER, FTP_PASS)."; exit 1; }
set -a; . "$ENV_FILE"; set +a
: "${FTP_HOST:?FTP_HOST not set}" "${FTP_USER:?FTP_USER not set}" "${FTP_PASS:?FTP_PASS not set}"

FILE="$DIR/api-contact.php"
grep -q "thynk_mix_" "$FILE" || { echo "mailer/api-contact.php is the old version (no Lab drawing support). Pull the latest main first."; exit 1; }

lftp -c "set ftp:ssl-allow yes; set ftp:ssl-force no; set ssl:verify-certificate no; open -u '${FTP_USER},${FTP_PASS}' '${FTP_HOST}'; put -O / '$FILE'; ls /api-contact.php; quit"
echo "Uploaded api-contact.php. Send a test from https://www.thynk.uk/contact/"
