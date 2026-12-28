#!/usr/bin/env bash
# Used by .github/workflows/app-android.yml, before signing: takes the processor types only computers have (x86, x86_64)
# out of an APK. Every Android phone sold in India is ARM, and both ARM kinds stay (old 32 bit phones too).
#
#   apk-for-phones.sh <file.apk> <path of zipalign>
set -euo pipefail
APK="$1"
ZIPALIGN="$2"
before=$(stat -c %s "$APK")
# 12: there was nothing to take out (the build makes only the phone kinds now).
zip -q -d "$APK" 'lib/x86/*' 'lib/x86_64/*' || [ $? -eq 12 ]
# Taking files out moves the others: put them back on the borders Android wants (16 KB for processor code).
"$ZIPALIGN" -f -P 16 4 "$APK" "$APK.aligned"
mv "$APK.aligned" "$APK"
list="$(unzip -Z1 "$APK")"
for kind in arm64-v8a armeabi-v7a; do
  grep -q "^lib/$kind/libreactnative.so$" <<<"$list" || { echo "::error::The APK has no code for $kind phones."; exit 1; }
done
if grep -q '^lib/x86' <<<"$list"; then echo "::error::Computer code is still in the APK."; exit 1; fi
echo "APK for phones: $((before / 1000000)) MB became $(($(stat -c %s "$APK") / 1000000)) MB"
