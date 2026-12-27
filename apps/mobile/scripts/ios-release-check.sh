#!/usr/bin/env bash
# Used by .github/workflows/app-ios-testflight.yml (and app-ios.yml for "look"). Says in plain words what is
# missing before any (slow, costly) Mac time is used. Never prints a value.
#
#   ios-release-check.sh secrets        the four GitHub secrets are there and look right
#   ios-release-check.sh files <dir>    writes the two key files into <dir>, readable only by this user
#   ios-release-check.sh apple          asks Apple: does the key work, are the app id and the app page there
#   ios-release-check.sh look <x.app>   the app has the real id and name, and the pages asked for (VIBHA_LOOK)
#   ios-release-check.sh app <x.app>    the signed app has the right id, texts, links and push setting
set -uo pipefail
BUNDLE="com.vibhapsychology.app"
GUIDE="docs/app/IPHONE_STEPS.md"
bad=0
say() { echo "::error::$1"; bad=1; }
finish() { [ "$bad" = 0 ] || { echo "Nothing was sent to Apple. Fix the lines above (guide: $GUIDE), then press Run workflow again."; exit 1; }; }

# A key pasted as it is, or as one line of base64.
plain() {
  case "$1" in
    *"BEGIN "*) printf '%s\n' "$1" | tr -d '\r' ;;
    *) printf '%s' "$1" | tr -d ' \r\n' | base64 -d 2>/dev/null | tr -d '\r' ;;
  esac
}

case "${1:-}" in
  secrets)
    issuer="${APPLE_API_ISSUER_ID:-}"; keyid="${APPLE_API_KEY_ID:-}"
    if [ -z "$issuer" ]; then say "Missing GitHub secret APPLE_API_ISSUER_ID. It is the long Issuer ID above the list of keys in App Store Connect ($GUIDE, part 5)."
    elif ! [[ "$issuer" =~ ^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$ ]]; then say "APPLE_API_ISSUER_ID does not look right. It has 36 letters, numbers and dashes, with no space before or after ($GUIDE, part 5)."; fi
    if [ -z "$keyid" ]; then say "Missing GitHub secret APPLE_API_KEY_ID. It is the 10 letter Key ID next to your key in App Store Connect ($GUIDE, part 5)."
    elif ! [[ "$keyid" =~ ^[A-Z0-9]{10}$ ]]; then say "APPLE_API_KEY_ID does not look right. It has exactly 10 capital letters and numbers, with no space before or after ($GUIDE, part 5)."; fi
    if [ -z "${APPLE_API_KEY_P8:-}" ]; then say "Missing GitHub secret APPLE_API_KEY_P8. It is everything inside the AuthKey file you downloaded from App Store Connect ($GUIDE, part 5)."
    elif ! plain "$APPLE_API_KEY_P8" | openssl pkey -noout 2>/dev/null; then say "APPLE_API_KEY_P8 is not a whole key. Open the .p8 file, select all, copy, and paste it again with its first and last line ($GUIDE, part 5)."; fi
    if [ -z "${APPLE_SIGNING_KEY:-}" ]; then say "Missing GitHub secret APPLE_SIGNING_KEY. It is the key you make once in Google Cloud Shell ($GUIDE, part 4)."
    elif ! plain "$APPLE_SIGNING_KEY" | openssl rsa -noout 2>/dev/null; then say "APPLE_SIGNING_KEY is not a whole RSA key. Copy everything in the file again, first and last line too ($GUIDE, part 4)."; fi
    if [ -z "${EAS_PROJECT_ID:-}" ]; then echo "::warning::No EAS_PROJECT_ID variable: this build works, but cannot get notifications ($GUIDE, part 6)."; fi
    finish
    echo "All four Apple secrets are there."
    ;;
  files)
    umask 077
    plain "$APPLE_API_KEY_P8" > "$2/asc.p8"
    plain "$APPLE_SIGNING_KEY" > "$2/signing.pem"
    ;;
  apple)
    # The tool reads APP_STORE_CONNECT_ISSUER_ID, _KEY_IDENTIFIER and _PRIVATE_KEY.
    if ! ids="$(app-store-connect bundle-ids list --bundle-id-identifier "$BUNDLE" --strict-match-identifier --json)"; then
      say "Apple did not accept the key. Check that APPLE_API_ISSUER_ID, APPLE_API_KEY_ID and APPLE_API_KEY_P8 belong to the same key, that its Access is App Manager, and that App Store Connect shows no agreement waiting to be accepted ($GUIDE, part 5)."
      finish
    fi
    id="$(printf '%s' "$ids" | python3 -c 'import json,sys; r=json.load(sys.stdin); print(r[0]["id"] if r else "")')"
    if [ -z "$id" ]; then say "Apple has no App ID $BUNDLE yet. Make it first ($GUIDE, part 2)."
    else
      caps="$(app-store-connect bundle-ids capabilities "$id" --json || true)"
      printf '%s' "$caps" | grep -q PUSH_NOTIFICATIONS || say "The App ID has no Push Notifications. Tick it ($GUIDE, part 2)."
      printf '%s' "$caps" | grep -q ASSOCIATED_DOMAINS || say "The App ID has no Associated Domains. Tick it ($GUIDE, part 2)."
    fi
    apps="$(app-store-connect apps list --bundle-id-identifier "$BUNDLE" --strict-match-identifier --json || true)"
    if [ "$(printf '%s' "$apps" | python3 -c 'import json,sys
try: print(len(json.load(sys.stdin)))
except ValueError: print(0)')" = 0 ]; then say "App Store Connect has no app page for $BUNDLE yet. Make it first ($GUIDE, part 3)."; fi
    finish
    echo "Apple knows the key, the App ID and the app page."
    ;;
  look)
    P="$2/Info.plist"; PB=/usr/libexec/PlistBuddy
    [ "$($PB -c 'Print :CFBundleIdentifier' "$P")" = "$BUNDLE" ] || say "The app has the wrong id."
    [ "$($PB -c 'Print :CFBundleDisplayName' "$P")" = "Vibha Psychology" ] || say "The app has the wrong name."
    settings="$(find "$2" -name app.config -type f | head -1)"
    root="$([ -n "$settings" ] && python3 -c 'import json,sys; print(((json.load(open(sys.argv[1])).get("extra") or {}).get("router") or {}).get("root") or "app")' "$settings")"
    want="app"; [ "${VIBHA_LOOK:-}" = "next" ] && want="app-next"
    [ "$root" = "$want" ] || say "The app was built with the pages of '$root', not '$want'."
    finish
    echo "The right app: $BUNDLE with the pages of $want."
    ;;
  app)
    P="$2/Info.plist"; PB=/usr/libexec/PlistBuddy; E="$(mktemp)"
    [ "$($PB -c 'Print :CFBundleIdentifier' "$P")" = "$BUNDLE" ] || say "The app has the wrong id."
    for k in NSCameraUsageDescription NSMicrophoneUsageDescription NSPhotoLibraryUsageDescription NSPhotoLibraryAddUsageDescription NSFaceIDUsageDescription; do
      $PB -c "Print :$k" "$P" > /dev/null 2>&1 || say "The app has no text for $k. iPhone closes the app when it asks."
    done
    [ "$($PB -c 'Print :NSAppTransportSecurity:NSAllowsArbitraryLoads' "$P")" = "false" ] || say "The app allows connections that are not HTTPS."
    [ -f "$2/PrivacyInfo.xcprivacy" ] || say "The app has no privacy file (PrivacyInfo.xcprivacy)."
    codesign --verify --deep --strict "$2" || say "The app is not signed properly."
    codesign -d --entitlements - --xml "$2" > "$E" 2> /dev/null
    [ "$($PB -c 'Print :aps-environment' "$E" 2>/dev/null)" = "production" ] || say "Notifications are not switched on in the signed app. Tick Push Notifications on the App ID ($GUIDE, part 2)."
    $PB -c 'Print :com.apple.developer.associated-domains' "$E" 2>/dev/null | grep -q "applinks:vibhapsychology.com" || say "Website links are not switched on in the signed app. Tick Associated Domains on the App ID ($GUIDE, part 2)."
    team="$($PB -c 'Print :com.apple.developer.team-identifier' "$E" 2>/dev/null)"
    rm -f "$E"
    finish
    echo "Signed app: id, texts, privacy file, notifications and links are all there."
    if [ -n "$team" ]; then echo "::notice::Your Apple Team ID is $team. Put it on Vercel as APPLE_TEAM_ID so website links open the app ($GUIDE, part 8)."; fi
    ;;
  *) echo "usage: ios-release-check.sh secrets | files <dir> | apple | look <path.app> | app <path.app>" >&2; exit 2 ;;
esac
