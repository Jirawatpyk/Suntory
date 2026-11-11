#!/usr/bin/env bash
# Builds both SCORM packages from src/ into dist/. Usage: ./build.sh
set -euo pipefail
cd "$(dirname "$0")"
NAME="Suntory-Fraud-Prevention"
BUILD_ID=$(date -u +%Y%m%d%H%M)   # cache-buster: browsers fetch fresh files after every re-upload to the LMS
rm -rf build dist; mkdir -p dist
AUDIO=$(cd src/media/audio 2>/dev/null && ls *.mp3 2>/dev/null | sed 's/\.mp3$//' | awk '{printf "%s\"%s\"", (NR>1?",":""), $0}' || true)
for v in 12 2004; do
  d=build/scorm$v; mkdir -p "$d"; cp -r src/. "$d"/
  find "$d" -name '.gitkeep' -delete
  # every local css/js reference gets ?v=<build>
  sed -i -E "s#(href|src)=\"([^\"]+\.(css|js))\"#\1=\"\2?v=$BUILD_ID\"#g" "$d"/index.html
  if [ "$v" = "12" ]; then ver="1.2"; cp manifest12.xml "$d"/imsmanifest.xml; else ver="2004"; cp manifest2004.xml "$d"/imsmanifest.xml; fi
  printf "window.COURSE_CFG = { version: '%s', passMark: 0.8 };\nwindow.COURSE_BUILD = '%s';\nwindow.COURSE_AUDIO = [%s];\n" "$ver" "$BUILD_ID" "$AUDIO" > "$d"/config.js
  # list every file in the manifest
  FILES=$(cd "$d" && find . -type f ! -name imsmanifest.xml | sed 's#^\./##' | sort | awk '{printf "      <file href=\"%s\"/>\n", $0}')
  python3 - "$d/imsmanifest.xml" "$FILES" <<'PY'
import sys, re
p, files = sys.argv[1], sys.argv[2]
s = open(p, encoding='utf-8').read()
s = re.sub(r'(<resource [^>]*>)\s*.*?(\s*</resource>)', lambda m: m.group(1) + '\n' + files + m.group(2), s, flags=re.S)
open(p, 'w', encoding='utf-8').write(s)
PY
  (cd "$d" && zip -qr -X "../../dist/${NAME}_SCORM$v.zip" .)
done
ls -la dist
