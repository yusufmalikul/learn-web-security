#!/usr/bin/env bash
# E2E: jalankan server, render halaman di Chrome headless, cek DOM.
set -u
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
PORT=3987; DB="$(mktemp -d)/e2e.db"
PORT=$PORT DB_PATH="$DB" node server.js >/dev/null & SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
sleep 1
DOM=$("$CHROME" --headless=new --disable-gpu --virtual-time-budget=4000 --dump-dom "http://localhost:$PORT/" 2>/dev/null)
fail=0
check() { if ! grep -q "$1" <<<"$DOM"; then echo "FAIL: $2"; fail=1; fi; }
check 'class="day' "kartu hari tidak dirender"
check 'class="chk"' "checkbox tidak dirender"
check 'lab-unprotected-admin-functionality' "link lab tidak ada"
if grep -qE '\[object |undefined' <<<"$DOM"; then echo "FAIL: ada teks [object ...] / undefined di halaman"; fail=1; fi
[ $fail = 0 ] && echo "PASS"
exit $fail
