#!/bin/bash
# THYNK deploy script — safe FTP upload
# Excludes /demo/ from deletion so demo sites are never wiped.

set -e

# Load FTP credentials from .env.deploy (untracked, never commit it)
ENV_FILE="$(cd "$(dirname "$0")" && pwd)/.env.deploy"
if [ ! -f "$ENV_FILE" ]; then
  echo "Missing $ENV_FILE. Copy .env.deploy.example to .env.deploy and fill in the FTP details."
  exit 1
fi
set -a; . "$ENV_FILE"; set +a
: "${FTP_HOST:?FTP_HOST not set in .env.deploy}" "${FTP_USER:?FTP_USER not set}" "${FTP_PASS:?FTP_PASS not set}"
cd "$(dirname "$0")"

echo "Building..."
npm run build

echo "Uploading to thynk.uk (excluding /demo/)..."
lftp -c "
set ftp:ssl-allow yes;
set ftp:ssl-force no;
set ssl:verify-certificate no;
open -u '${FTP_USER},${FTP_PASS}' '${FTP_HOST}';
mirror --reverse --delete --exclude=^demo/ --verbose --parallel=5 $(pwd)/out/ /;
quit
"

echo "Done — https://www.thynk.uk"
