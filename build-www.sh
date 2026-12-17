#!/bin/sh
# يجهّز مجلد www لـ Capacitor. يتوقف عند أول خطأ.
set -eu
cd "$(dirname "$0")"
FILES="index.html app.js styles.css sw.js manifest.webmanifest"
for f in $FILES assets/icon-192.png assets/icon-512.png assets/icon-maskable-512.png assets/favicon.svg; do
  [ -f "$f" ] || { echo "خطأ: الملف مفقود: $f" >&2; exit 1; }
done
rm -rf www
mkdir www
cp $FILES www/
cp -R assets www/
echo "www جاهز"
