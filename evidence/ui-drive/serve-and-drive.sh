#!/bin/bash
# PORT=5201 CDP=9601 serve-and-drive.sh DIR STEPS.mjs SECONDS OUTDIR
# Serves the worktree DIR (with node_modules) and drives it in a headless Chromium.
# Two runs side by side need different PORT and CDP.
S=$(cd "$(dirname "$0")" && pwd)
cd "$1"; node node_modules/vite/bin/vite.js --host 127.0.0.1 --strictPort --port ${PORT:-5199} > $S/vite-${PORT}.log 2>&1 & V=$!
for i in $(seq 60); do curl -s -o /dev/null http://127.0.0.1:${PORT:-5199}/ && break; sleep 0.5; done
timeout "$3" node $S/browser.mjs http://127.0.0.1:${PORT:-5199}/ ${4:-$S/shots} $2; kill $V; wait $V 2>/dev/null; true
