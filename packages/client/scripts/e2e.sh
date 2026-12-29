#!/bin/sh
# yarn client:e2e, every flow of .argent/e2e over the unattended build, on an iPhone simulator and an
# android emulator at the same time, booting whichever is off and shutting it down at the end
set -eu

# the simulator by its default name, the AVD by its hardware profile so a renamed one still counts
iphone="iPhone 18 Pro Max"
profile=pixel_9_pro

cd "$(dirname "$0")/.."
out=build/unattended
argent=../../node_modules/.bin/argent
command -v adb >/dev/null || { echo "missing adb on the PATH" >&2; exit 1; }
# a malformed flow or a missing device fails here, before the builds
for flow in .argent/e2e/*.yaml; do $argent e2e check "$flow" >/dev/null; done
udid=$(xcrun simctl list devices available | grep -F "    $iphone (" | grep -oE '[0-9A-F-]{36}' | tail -1)
: "${udid:?no $iphone simulator}"
ini=$(grep -lx "hw.device.name=$profile" ~/.android/avd/*.avd/config.ini | head -1)
: "${ini:?no AVD with the $profile profile}"
avd=$(basename "$(dirname "$ini")" .avd)

scripts/unattended-build.sh

# what was off before the run goes down after it, a failed or cut run included
# the emulator by its process, adb can miss a running one
emulator() { pgrep -f -- "(-avd |@)$avd( |\$)" || true; }
emu_on=$(emulator)
booted=$(xcrun simctl list devices booted)
sim_on=$(echo "$booted" | grep "$udid" || true)
close() {
  # shellcheck disable=SC2046
  kill $(jobs -p) 2>/dev/null || true
  [ -n "$sim_on" ] || $argent run shutdown-device --udid "$udid" >/dev/null || true
  # shellcheck disable=SC2046
  [ -n "$emu_on" ] || kill $(emulator) 2>/dev/null || true
}
trap close EXIT
# sh skips the exit trap on a signal
trap 'exit 130' INT TERM

# both boot at the same time, the simulator install fills the wait for the emulator
ios_setup() {
  $argent run boot-device --udid "$udid" --headless >/dev/null
  xcrun simctl install "$udid" "$out/AmbitoDolar.app"
  # the flows read Argentine Spanish, each launch relaunches the app into it
  $argent run system-settings --udid "$udid" \
    --settings-json '{"language":["es-AR"],"region":"es_AR"}' >/dev/null
}
ios_setup &
setup=$!
# without an emulator the simulator still ends its boot, a shutdown halfway leaves it on
serial=$($argent run boot-device --avdName "$avd" --json | jq -er .serial) || { wait "$setup"; exit 1; }
wait "$setup"
# a tool server from before the simulator boot never reaches its devtools (argent #561), a free
# port since a stale server may hold the default one, the idle exit of an autospawn
$argent server start --detach --force --port 0 --idle-timeout 30 >/dev/null

# the failed steps leave their screenshots in build/e2e
android() {
  # a cold emulator can raise "Process system isn't responding" over the app
  [ -n "$emu_on" ] || adb -s "$serial" shell settings put global hide_error_dialogs 1
  adb -s "$serial" install -r "$out/app-release.apk" >/dev/null
  # the per app language, the emulator itself stays in en-US
  adb -s "$serial" shell cmd locale set-app-locales im.outa.AmbitoDolar --locales es-AR
  exec $argent e2e run .argent/e2e --device "$serial" --output build/e2e/android
}
command rm -rf build/e2e
mkdir -p build/e2e
android >build/e2e/android.log 2>&1 &
android=$!
$argent e2e run .argent/e2e --device "$udid" --output build/e2e/ios &
ios=$!
# both end even when one fails, android prints after ios
status=0
wait "$ios" || status=1
wait "$android" || status=1
cat build/e2e/android.log
exit "$status"
