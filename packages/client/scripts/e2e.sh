#!/bin/sh
# yarn client:e2e, every flow of .argent/e2e on an iPhone simulator and then on an android emulator,
# booting whichever is off and shutting it down at the end, over the unattended build
set -eu

# the simulator by its default name, the AVD by its hardware profile so a renamed one still counts
iphone="iPhone 18 Pro Max"
profile=pixel_9_pro

client=$(cd "$(dirname "$0")/.." && pwd)
out=$client/build/unattended
argent() { "$client/../../node_modules/.bin/argent" "$@"; }
cd "$client"
# a missing tool fails here and not after the builds
for c in xcrun pod adb emulator; do
  command -v "$c" >/dev/null || { echo "missing $c on the PATH" >&2; exit 1; }
done
# macOS ships a java stub, java_home answers only with a JDK installed
/usr/libexec/java_home >/dev/null 2>&1 || { echo "missing a JDK" >&2; exit 1; }
: "${ANDROID_HOME:?missing ANDROID_HOME}"
# a malformed flow fails here, before the builds
for flow in .argent/e2e/*.yaml; do argent e2e check "$flow" >/dev/null; done
# the devices before the builds, a missing one fails in seconds
sim=$(xcrun simctl list devices available | grep -F "    $iphone (" | grep -oE '[0-9A-F-]{36}' | tail -1)
: "${sim:?no $iphone simulator}"
avds=~/.android/avd
ini=$(grep -lx "hw.device.name=$profile" "$avds"/*.avd/config.ini 2>/dev/null | sed -n 1p)
: "${ini:?no AVD with the $profile profile}"
avd=$(basename "$(dirname "$ini")" .avd)

"$client/scripts/unattended-build.sh"

# what was off before the run goes down after it, a failed run included
sim_off= emu_off= pid=
xcrun simctl list devices | grep -F "($sim) (Shutdown)" >/dev/null && sim_off=1
close() {
  [ -z "$sim_off" ] || xcrun simctl shutdown "$sim" >/dev/null 2>&1 || true
  # by the process it started, a serial could be another emulator that came up meanwhile
  [ -z "$emu_off" ] || kill "$pid" 2>/dev/null || true
}
# ctrl-c too, sh skips the exit trap on a signal
trap close EXIT
trap 'exit 130' INT TERM

# boots it when off and waits for the boot
xcrun simctl bootstatus "$sim" -b >/dev/null
xcrun simctl install "$sim" "$out/AmbitoDolar.app"
# the flows read Argentine Spanish, each launch relaunches the app into it
argent run system-settings --udid "$sim" \
  --settings-json '{"language":["es-AR"],"region":"es_AR"}' >/dev/null
# a tool server from before the simulator boot never reaches its devtools (argent #561), a free
# port since a stale server may hold the default one, the idle exit of an autospawn
argent server start --detach --force --port 0 --idle-timeout 30 >/dev/null
# both devices run even when the first fails, the exit status says whether either did, a directory
# run skips the flows whose requires block names another platform
status=0
argent e2e run .argent/e2e --device "$sim" || status=1

# a running emulator counts only when it is that AVD, another one would run the flows on its screen
emu=
for serial in $(adb devices | awk '/^emulator-.*device$/ { print $1 }'); do
  if [ "$(adb -s "$serial" emu avd name 2>/dev/null | sed -n 1p | tr -d '\r')" = "$avd" ]; then
    emu=$serial
  fi
done
if [ -z "$emu" ]; then
  emu_off=1
  before=$(adb devices | awk '/^emulator-/ { print $1 }')
  emulator -avd "$avd" -no-boot-anim -no-audio >/dev/null 2>&1 &
  pid=$!
  tries=0
  # the new serial, another emulator also answers adb
  until emu=$(adb devices | awk '/^emulator-/ { print $1 }' | grep -vxF "$before" | sed -n 1p) &&
    [ -n "$emu" ] && [ "$(adb -s "$emu" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]; do
    kill -0 "$pid" 2>/dev/null && [ "$tries" -lt 150 ] ||
      { echo "the $avd emulator never booted" >&2; exit 1; }
    sleep 2
    tries=$((tries + 1))
  done
  # a cold emulator can raise "Process system isn't responding" over the app
  adb -s "$emu" shell settings put global hide_error_dialogs 1
fi
adb -s "$emu" install -r "$out/app-release.apk" >/dev/null
# the per app language, the emulator itself stays in en-US
adb -s "$emu" shell cmd locale set-app-locales im.outa.AmbitoDolar --locales es-AR

argent e2e run .argent/e2e --device "$emu" || status=1
exit "$status"
