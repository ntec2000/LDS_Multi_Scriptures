#!/usr/bin/env bash
# 에뮬레이터에 검사용 앱을 설치하고 화면을 확인한다.
set -u
apk=$1; out=$2; pkg=io.github.ntec2000.scriptures
mkdir -p "$out"
adb shell cmd overlay enable com.android.internal.systemui.navbar.threebutton || true
adb install -r "$apk" || exit 1
adb shell am start -W -n $pkg/com.lds.scripture.MainActivity
sleep 8
pid=$(adb shell pidof $pkg | tr -d '\r')
adb forward tcp:9222 localabstract:webview_devtools_remote_$pid
adb exec-out screencap -p > "$out/0-phone-home.png"
node tools/smoke-cdp.mjs 9222 "$out"; code=$?
adb exec-out screencap -p > "$out/9-phone-last.png"
adb logcat -d -t 400 > "$out/logcat.txt"
exit $code
