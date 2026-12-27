#!/usr/bin/env bash
# The new app as a web page with invented people, for Kavya to try. Plain files that work from any folder of any
# website (all addresses are relative, pages live behind "#", nothing is asked from another host).
#   bash scripts/preview-next.sh <out folder>
# Run it through the lock: bash scripts/agents/gate.sh run bash apps/mobile/scripts/preview-next.sh /tmp/preview
set -euo pipefail
OUT="${1:?which folder?}"
cd "$(dirname "$0")/.."
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
# Its own cache: Metro shares one in /tmp between all copies of this project, and would mix their pages.
mkdir -p "$TMP/cache"
TMPDIR="$TMP/cache" EXPO_NO_TELEMETRY=1 CI=1 EXPO_PUBLIC_API_MODE=mock EXPO_PUBLIC_PREVIEW=1 VIBHA_LOOK=next npx expo export -p web --output-dir "$TMP/web"
node scripts/preview-next-finish.mjs "$TMP/web" "$OUT"
