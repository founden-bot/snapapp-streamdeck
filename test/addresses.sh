# The same command the Karabiner rules run, with SnapApp installed and then without it.
CMD="open 'snapapp://capture' || open -b com.apple.screenshot.launcher"
up() { for i in $(seq 1 80); do pgrep -x "$1" > /dev/null && return 0; sleep 0.25; done; return 1; }
pkill -x SnapApp; sleep 2
/bin/sh -c "$CMD"; up SnapApp && echo "ok   with SnapApp: it came up" || { echo "FAIL with SnapApp"; exit 1; }
sleep 4; screencapture -x shots/karabiner-with.png
pkill -x SnapApp; sleep 1; sudo rm -rf /Applications/SnapApp.app
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -kill -r -domain local -domain system -domain user > /dev/null 2>&1; sleep 3
/bin/sh -c "$CMD"; up screencaptureui && echo "ok   without SnapApp: the macOS screenshot bar came up" || { echo "FAIL without SnapApp"; ps -A | grep -i screen; exit 1; }
sleep 2; screencapture -x shots/karabiner-without.png
