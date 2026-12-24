adb install -r app.apk || exit 1
P=$(adb shell pm list packages -3 | tr -d '\r' | sed 's/package://' | grep -i vibha | head -1); echo "package $P"
adb logcat -c; adb shell monkey -p "$P" -c android.intent.category.LAUNCHER 1; sleep 25
echo "PID: $(adb shell pidof $P)"
adb logcat -d -b crash | tail -80
adb logcat -d | grep -E "ReactNativeJS|FATAL|AndroidRuntime|SoLoader|ExpoModules|Fatal signal" | tail -80
[ -n "$(adb shell pidof $P)" ]
