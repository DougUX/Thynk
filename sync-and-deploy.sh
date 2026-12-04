#!/bin/bash
set -e

# Load FTP credentials from .env.deploy (untracked, never commit it)
ENV_FILE="$(cd "$(dirname "$0")" && pwd)/.env.deploy"
if [ ! -f "$ENV_FILE" ]; then
  echo "Missing $ENV_FILE. Copy .env.deploy.example to .env.deploy and fill in the FTP details."
  exit 1
fi
set -a; . "$ENV_FILE"; set +a
: "${FTP_HOST:?FTP_HOST not set in .env.deploy}" "${FTP_USER:?FTP_USER not set}" "${FTP_PASS:?FTP_PASS not set}"

SRC="/Users/doug/.gemini/antigravity/brain/bdf24921-aba2-4cc4-974c-ae4eced48f90/.user_uploaded"
SITE="/Users/doug/Business/ThYnk/ThynkSite"

echo "1/5 Copying brand logo, studio hero & 15 work product images..."
mkdir -p "$SITE/public/assets/brand" "$SITE/public/assets/work" "$SITE/public/assets/studio" "$SITE/public/assets/lab/gallery" "$SITE/public/assets/lab/line-to-form"

# Sync Studio main hero image ("Refined champagne perfume box.png")
STUDIO_IMG=$(find /Users/doug/Business/ThYnk /Users/doug/Desktop /Users/doug/Downloads /Users/doug/Documents -maxdepth 5 -type f -iname "Refined champagne perfume box.png" ! -path "*/public/*" ! -path "*/out/*" 2>/dev/null | head -n 1)
if [ -n "$STUDIO_IMG" ] && [ -f "$STUDIO_IMG" ]; then
  echo "   Found Studio hero image: $STUDIO_IMG"
  cp -f "$STUDIO_IMG" "$SITE/public/assets/studio/refined-champagne-perfume-box.png"
else
  echo "   WARNING: 'Refined champagne perfume box.png' not found in ThYnk/Desktop/Downloads/Documents!"
fi

# Metallic THYNK logo
cp "$SRC/media_1795996955058_ad68c052.jpg" "$SITE/public/assets/brand/thynk-logo.jpg"

# 15 new fragrance & luxury packaging images
cp "$SRC/media_1795998834814_2f258b93.jpg" "$SITE/public/assets/work/lumora-obsidian.jpg"
cp "$SRC/media_1795998838219_1feb5175.jpg" "$SITE/public/assets/work/lumora-gold.jpg"
cp "$SRC/media_1795998859101_ffe46e31.jpg" "$SITE/public/assets/work/mclaren-w1.jpg"
cp "$SRC/media_1795998867591_356eb60e.jpg" "$SITE/public/assets/work/lumiere-de-paris.jpg"
cp "$SRC/media_1795998873964_cffdddf9.jpg" "$SITE/public/assets/work/solaris.jpg"
cp "$SRC/media_1795998883710_96e74c9d.jpg" "$SITE/public/assets/work/dawn-kiss.jpg"
cp "$SRC/media_1795998904954_f69e429d.jpg" "$SITE/public/assets/work/nuit-de-paris.jpg"
cp "$SRC/media_1795998916513_8fde91f3.jpg" "$SITE/public/assets/work/veiled-muse-closed.jpg"
cp "$SRC/media_1795998919056_cb3d0a00.jpg" "$SITE/public/assets/work/veiled-muse-open.jpg"
cp "$SRC/media_1795998928804_08197aad.jpg" "$SITE/public/assets/work/lumera-closed.jpg"
cp "$SRC/media_1795998966700_3d612beb.jpg" "$SITE/public/assets/work/lumera-open.jpg"
cp "$SRC/media_1795998979393_2e6cc4f5.jpg" "$SITE/public/assets/work/sculptura-closed.jpg"
cp "$SRC/media_1795998982228_3ca44284.jpg" "$SITE/public/assets/work/sculptura-open.jpg"
cp "$SRC/media_1795999000996_2f4e0c81.jpg" "$SITE/public/assets/work/arche.jpg"
cp "$SRC/media_1795999021382_515c9a64.jpg" "$SITE/public/assets/work/mayfair-amber.jpg"

copy_image() {
  local FILE="$1"
  local DEST_DIR="$2"
  local BASE=$(basename "$FILE")
  local EXT="${BASE##*.}"
  local LOWER_EXT=$(echo "$EXT" | tr '[:upper:]' '[:lower:]')
  case "$LOWER_EXT" in
    jpg|jpeg|png|webp|avif|gif)
      cp "$FILE" "$DEST_DIR/$BASE"
      ;;
    heic|heif)
      local NAME_NO_EXT="${BASE%.*}"
      sips -s format jpeg "$FILE" --out "$DEST_DIR/${NAME_NO_EXT}.jpg" >/dev/null
      ;;
    mp4)
      if [ ! -f "$SITE/public/assets/lab/hero.mp4" ]; then
        cp "$FILE" "$SITE/public/assets/lab/hero.mp4"
      fi
      ;;
  esac
}

echo "2/5 Locating & syncing ThYnk-Lab-Images + FROM A LINE TO A FORM images..."
LAB_SRC=""
for CANDIDATE in \
  "/Users/doug/Business/ThYnk/ThYnk-Lab-Images" \
  "/Users/doug/Business/ThYnk/ThynkSite/ThYnk-Lab-Images" \
  "/Users/doug/Business/ThYnk/ThynkSite/public/assets/ThYnk-Lab-Images" \
  "/Users/doug/Business/ThYnk/ThynkSite/public/assets/lab/ThYnk-Lab-Images" \
  "/Users/doug/Desktop/ThYnk-Lab-Images" \
  "/Users/doug/Downloads/ThYnk-Lab-Images"; do
  if [ -d "$CANDIDATE" ]; then
    LAB_SRC="$CANDIDATE"
    break
  fi
done

if [ -z "$LAB_SRC" ]; then
  LAB_SRC=$(find /Users/doug/Business/ThYnk -maxdepth 4 -type d -iname "*ThYnk-Lab-Images*" 2>/dev/null | head -n 1)
fi

if [ -n "$LAB_SRC" ] && [ -d "$LAB_SRC" ]; then
  echo "   Found lab folder: $LAB_SRC"
  rm -rf "$SITE/public/assets/lab/gallery" "$SITE/public/assets/lab/line-to-form"
  mkdir -p "$SITE/public/assets/lab/gallery" "$SITE/public/assets/lab/line-to-form"

  # Check for a dedicated subfolder for "FROM A LINE TO A FORM" inside ThYnk-Lab-Images or ThYnk
  LTF_DIR=$(find "$LAB_SRC" /Users/doug/Business/ThYnk -maxdepth 3 -type d \( -iname "*line*form*" -o -iname "*from*line*" \) 2>/dev/null | head -n 1)
  if [ -n "$LTF_DIR" ] && [ -d "$LTF_DIR" ]; then
    echo "   Found Line-to-Form folder: $LTF_DIR"
    find "$LTF_DIR" -type f ! -name ".*" | while IFS= read -r FILE; do
      copy_image "$FILE" "$SITE/public/assets/lab/line-to-form"
    done
  fi

  # Sync all images from ThYnk-Lab-Images into gallery/
  find "$LAB_SRC" -type f ! -name ".*" | while IFS= read -r FILE; do
    copy_image "$FILE" "$SITE/public/assets/lab/gallery"
  done

  LAB_COUNT=$(find "$SITE/public/assets/lab/gallery" -type f | wc -l | tr -d ' ')
  LTF_COUNT=$(find "$SITE/public/assets/lab/line-to-form" -type f | wc -l | tr -d ' ')
  echo "   Synced $LAB_COUNT images into public/assets/lab/gallery/ ($LTF_COUNT in line-to-form/)"
else
  echo "   WARNING: ThYnk-Lab-Images folder not found under /Users/doug/Business/ThYnk."
fi

echo "3/5 Syncing Thynk-Lab-Videos/home.mp4 & loader.mp4 (exact paths & faststart)..."
mkdir -p "$SITE/public/Thynk-Lab-Videos" "$SITE/public/assets/home" "/Users/doug/Business/ThYnk/Thynk-Lab-Videos"
HOME_VID=""
for CANDIDATE in \
  "/Users/doug/Business/ThYnk/Thynk-Lab-Videos/home.mp4" \
  "/Users/doug/Business/ThYnk/ThYnk-Lab-Videos/home.mp4" \
  "/Users/doug/Business/ThYnk/ThynkSite/Thynk-Lab-Videos/home.mp4" \
  "/Users/doug/Desktop/Thynk-Lab-Videos/home.mp4" \
  "/Users/doug/Downloads/Thynk-Lab-Videos/home.mp4" \
  "/Users/doug/Downloads/home.mp4" \
  "/Users/doug/Desktop/home.mp4"; do
  if [ -f "$CANDIDATE" ]; then
    HOME_VID="$CANDIDATE"
    break
  fi
done

if [ -z "$HOME_VID" ]; then
  HOME_VID=$(find /Users/doug/Business/ThYnk -maxdepth 4 -type f -name "home.mp4" ! -path "*/public/*" ! -path "*/out/*" 2>/dev/null | head -n 1)
fi

if [ -n "$HOME_VID" ] && [ -f "$HOME_VID" ]; then
  echo "   Found NEW hero video: $HOME_VID"
  if command -v ffmpeg >/dev/null 2>&1; then
    ffmpeg -y -i "$HOME_VID" -c copy -movflags +faststart "$SITE/public/Thynk-Lab-Videos/home.mp4" >/dev/null 2>&1 \
      || cp -f "$HOME_VID" "$SITE/public/Thynk-Lab-Videos/home.mp4"
    echo "   Prepared faststart MP4 -> public/Thynk-Lab-Videos/home.mp4"
  else
    cp -f "$HOME_VID" "$SITE/public/Thynk-Lab-Videos/home.mp4"
    echo "   Copied MP4 -> public/Thynk-Lab-Videos/home.mp4"
  fi
  cp -f "$SITE/public/Thynk-Lab-Videos/home.mp4" "$SITE/public/assets/home/home.mp4"
else
  echo "   WARNING: Thynk-Lab-Videos/home.mp4 not found!"
fi

# Locate and sync loader.mp4 into Thynk-Lab-Videos/loader.mp4 and public/Thynk-Lab-Videos/loader.mp4
LOADER_VID=""
for CANDIDATE in \
  "/Users/doug/Business/ThYnk/Thynk-Lab-Videos/loader.mp4" \
  "/Users/doug/Business/ThYnk/ThYnk-Lab-Videos/loader.mp4" \
  "/Users/doug/Business/ThYnk/ThynkSite/Thynk-Lab-Videos/loader.mp4" \
  "/Users/doug/Business/ThYnk/loader.mp4" \
  "/Users/doug/Desktop/Thynk-Lab-Videos/loader.mp4" \
  "/Users/doug/Downloads/Thynk-Lab-Videos/loader.mp4" \
  "/Users/doug/Downloads/loader.mp4" \
  "/Users/doug/Desktop/loader.mp4"; do
  if [ -f "$CANDIDATE" ]; then
    LOADER_VID="$CANDIDATE"
    break
  fi
done

if [ -z "$LOADER_VID" ]; then
  LOADER_VID=$(find /Users/doug/Business/ThYnk -maxdepth 4 -type f -name "loader.mp4" ! -path "*/public/*" ! -path "*/out/*" 2>/dev/null | head -n 1)
fi

if [ -n "$LOADER_VID" ] && [ -f "$LOADER_VID" ]; then
  echo "   Found loader video: $LOADER_VID"
  if [ "$LOADER_VID" != "/Users/doug/Business/ThYnk/Thynk-Lab-Videos/loader.mp4" ]; then
    cp -f "$LOADER_VID" "/Users/doug/Business/ThYnk/Thynk-Lab-Videos/loader.mp4"
  fi
  if command -v ffmpeg >/dev/null 2>&1; then
    ffmpeg -y -i "$LOADER_VID" -c copy -movflags +faststart "$SITE/public/Thynk-Lab-Videos/loader.mp4" >/dev/null 2>&1 \
      || cp -f "$LOADER_VID" "$SITE/public/Thynk-Lab-Videos/loader.mp4"
    echo "   Prepared faststart MP4 -> public/Thynk-Lab-Videos/loader.mp4"
  else
    cp -f "$LOADER_VID" "$SITE/public/Thynk-Lab-Videos/loader.mp4"
    echo "   Copied MP4 -> public/Thynk-Lab-Videos/loader.mp4"
  fi
else
  echo "   WARNING: loader.mp4 not found! Place loader.mp4 in /Users/doug/Business/ThYnk/Thynk-Lab-Videos/ or Downloads/Desktop."
fi
ls -lh "$SITE/public/Thynk-Lab-Videos/" || true

echo "4/5 Building Next.js static export..."
cd "$SITE"
npm run build

echo "5/5 Deploying to thynk.uk (force-uploading home.mp4 & loader.mp4)..."
LFTP_UPLOADS=""
[ -f "$SITE/public/Thynk-Lab-Videos/home.mp4" ] && LFTP_UPLOADS="$LFTP_UPLOADS put -O /Thynk-Lab-Videos $SITE/public/Thynk-Lab-Videos/home.mp4; put -O /assets/home $SITE/public/assets/home/home.mp4;"
[ -f "$SITE/public/Thynk-Lab-Videos/loader.mp4" ] && LFTP_UPLOADS="$LFTP_UPLOADS put -O /Thynk-Lab-Videos $SITE/public/Thynk-Lab-Videos/loader.mp4;"
lftp -c "set ftp:ssl-allow yes; set ftp:ssl-force no; set ssl:verify-certificate no; open -u '${FTP_USER},${FTP_PASS}' '${FTP_HOST}'; mirror --reverse --delete --exclude=^demo/ --parallel=3 $SITE/out/ /; mkdir -p /Thynk-Lab-Videos; mkdir -p /assets/home; $LFTP_UPLOADS quit"

echo "✅ Done! Hard refresh https://www.thynk.uk, /work, /studio, and /lab"
