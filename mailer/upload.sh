#!/bin/bash
# Upload the two PHP mailers to the Namecheap host that serves mailer.thynk.uk:
#   api-contact.php  the contact form
#   api-idea.php     the Lab "Send your idea" drawings (separate endpoint)
# The website itself is on Vercel, so these are the only files that still need
# FTP after a mailer change.
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
ENV_FILE="$DIR/../.env.deploy"
[ -f "$ENV_FILE" ] || { echo "Missing $ENV_FILE (FTP_HOST, FTP_USER, FTP_PASS)."; exit 1; }
set -a; . "$ENV_FILE"; set +a
: "${FTP_HOST:?FTP_HOST not set}" "${FTP_USER:?FTP_USER not set}" "${FTP_PASS:?FTP_PASS not set}"

CONTACT="$DIR/api-contact.php"
IDEA="$DIR/api-idea.php"
[ -f "$IDEA" ] || { echo "mailer/api-idea.php is missing. Get the latest main first."; exit 1; }
grep -q "thynk_mix_" "$CONTACT" || { echo "mailer/api-contact.php is the old version. Get the latest main first."; exit 1; }

lftp -c "set ftp:ssl-allow yes; set ftp:ssl-force no; set ssl:verify-certificate no; open -u '${FTP_USER},${FTP_PASS}' '${FTP_HOST}'; put -O / '$CONTACT'; put -O / '$IDEA'; ls /api-contact.php /api-idea.php; quit"
echo "Uploaded api-contact.php and api-idea.php."
echo "Check (sends no email): it should say 'The drawing did not come through':"
curl -s https://mailer.thynk.uk/api-idea.php -H 'Origin: https://www.thynk.uk' -H 'Content-Type: application/json' \
  -d '{"name":"check","email":"check@example.com","drawing":"data:image/png;base64,AAAA"}'
echo
