#!/usr/bin/env bash
# Used by .github/workflows/app-android.yml: is this APK really the app that was asked for?
# VIBHA_LOOK=next must give the new pages under the new app's own name and id; anything else
# must give today's app. So the new app can never carry the live app's id, nor the other way round.
#
#   android-look-check.sh <file.apk>
set -uo pipefail
APK="$1"
BT="$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)"
info="$("$BT/aapt2" dump badging "$APK")" || { echo "::error::The APK cannot be read."; exit 1; }
settings="$(unzip -p "$APK" assets/app.config)" || { echo "::error::The APK has no settings file (assets/app.config)."; exit 1; }
id="$(printf '%s\n' "$info" | sed -n "s/^package: name='\([^']*\)'.*/\1/p")"
label="$(printf '%s\n' "$info" | sed -n "s/^application-label:'\([^']*\)'.*/\1/p")"
root="$(printf '%s' "$settings" | node -e 'let s="";process.stdin.on("data",(d)=>(s+=d)).on("end",()=>console.log(JSON.parse(s).extra?.router?.root??"app"))')"
if [ "${VIBHA_LOOK:-}" = "next" ]; then want="com.vibhapsychology.app.next|Vibha Psychology|app-next"; else want="com.vibhapsychology.app|Vibha Psychology|app"; fi
echo "Built:  $id|$label|$root"
echo "Wanted: $want"
[ "$id|$label|$root" = "$want" ] || { echo "::error::This is not the app that was asked for."; exit 1; }
