#!/bin/bash
# IMDE Browser Bridge - Diagnostic
BRIDGE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT="${PORT:-8765}"
BASE="http://localhost:$PORT"

pretty() { if command -v jq &>/dev/null; then jq "$@"; else cat; fi; }

echo "=== IMDE Bridge Diagnostic ==="
echo ""
echo "1. Server Process:"
pgrep -af "node.*index.js" || echo "  NO SERVER RUNNING"

echo ""
echo "2. Port $PORT:"
(ss -tlnp 2>/dev/null || netstat -tlnp 2>/dev/null) | grep ":$PORT " || echo "  PORT NOT LISTENING"

echo ""
echo "3. HTTP Endpoints:"
curl -sf "$BASE/api/status" | pretty . || echo "  HTTP FAILED"

echo ""
echo "4. File Listing:"
curl -sf "$BASE/api/files" | pretty '.files | length' || echo "  FILES FAILED"

echo ""
echo "5. WebSocket Test:"
# Run from server/ so the installed 'ws' package resolves (package is ESM)
(cd "$BRIDGE_DIR/server" && timeout 8 node --input-type=module -e "
import WebSocket from 'ws';
const ws = new WebSocket('ws://localhost:$PORT');
const t = setTimeout(() => { console.log('WS: TIMEOUT'); process.exit(1); }, 5000);
ws.on('open', () => { console.log('WS: CONNECTED'); ws.send(JSON.stringify({type:'ping'})); });
ws.on('message', d => { console.log('WS:', d.toString().substring(0,100)); if (d.toString().includes('pong')) { clearTimeout(t); ws.close(); } });
ws.on('close', () => { console.log('WS: CLOSED'); process.exit(0); });
ws.on('error', e => { console.log('WS ERROR:', e.message); process.exit(1); });
" 2>&1) || echo "  WS FAILED"

echo ""
echo "6. Upload Test:"
TMP="$(mktemp)"; echo "bridge diagnostic $(date)" > "$TMP"
RESP="$(curl -sf -X POST -F "files=@$TMP;filename=diagnostic-upload.txt" "$BASE/api/upload")" && echo "$RESP" | pretty . || echo "  UPLOAD FAILED"
rm -f "$TMP"

echo ""
echo "7. Download Test:"
NAME="$(echo "$RESP" | sed -n 's/.*"fileId":"\([^"]*\)".*/\1/p')"
if [ -n "$NAME" ] && curl -sf "$BASE/api/download/$NAME" | head -c 50 >/dev/null; then
  echo "  DOWNLOAD OK ($NAME)"
else
  echo "  DOWNLOAD FAILED"
fi

echo ""
echo "8. Path traversal check (expect 404):"
echo "  HTTP $(curl -s -o /dev/null -w '%{http_code}' "$BASE/api/download/..%2Fserver%2Fpackage.json")"

echo ""
echo "9. Disk Space:"
df -h "$BRIDGE_DIR" | tail -1

echo ""
echo "10. Memory:"
free -h 2>/dev/null | head -2 || echo "  (free not available)"

echo ""
echo "=== Diagnostic Complete ==="
