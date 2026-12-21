# E2E

Read this before adding, changing or running a flow in `packages/client/.argent/e2e/` or
touching the unattended build, `Settings.UNATTENDED` included.

- Argent YAML in `packages/client/.argent/e2e/`, one flow per file. `yarn client:e2e`
  (`packages/client/scripts/e2e.sh`) checks every flow with `argent e2e check` before the builds, builds when needed, installs and runs them on the iPhone 18 Pro Max
  simulator, then on the emulator of the AVD with the `pixel_9_pro` profile, booted when it does not run. A device off before the run goes down at the end, a failed or cut run included. A tool server from before the simulator boot never reaches its devtools (argent #561), the script restarts it. A folder run skips a flow whose `requires:` names another platform. One alone, on a booted
  device with the build installed:
  `yarn workspace @ambito-dolar/client exec argent e2e run <name> --device <udid>`.
- Run on an unattended build (`UNATTENDED=true`, `Settings.UNATTENDED`): the developer screen in a
  Release, the activity toast, clear rates and load error flows go through it, no update toast or
  donation modal of its own. `yarn client:build:unattended` (`packages/client/scripts/unattended-build.sh`) writes
  it into `packages/client/build/unattended/`, the store screenshots use it too. Release builds
  without the Sentry DSN and the Amplitude key, Gradle for the APK with the env files loaded the way
  Expo loads them because `expo run:android` always installs on a device. It builds only when
  `packages/client`, `packages/core` or `yarn.lock` changed after the last one, `--force` after an
  Xcode bump or a deleted source file, the change check sees neither. It needs no `packages/client/.env`: the app runs on the fixtures, the widgets draw the
  empty text, and the donation products are the mock ones (`packages/client/hooks/useDonationProducts.ts`), so the flows
  pass with or without it.
- Device in `es-AR`, `packages/client/scripts/e2e.sh` sets it on both, by hand for a run alone (iOS `argent run system-settings` `language` and `region`, Android
  `adb shell cmd locale set-app-locales im.outa.AmbitoDolar --locales es-AR`), iOS system strings
  (`Barra de pestañas`) and Android differences go under `when: { platform: ... }`: the Android
  toast is outside the accessibility tree.
- Selectors by visible text, the app has no `testID`. `text` matches a case-insensitive substring,
  a row title holding the text of what it shows (`Ver toast de actividad`) needs an anchored regex.
- `echo` in English, the feature or behaviour checked, never the Spanish label the step taps:
  `the theme follows light and dark and goes back to system`. Same in `packages/screenshots/flows/`.
- `relative-dates` turns relative dates back on first when a failed run left them off. A failed
  `appearance` run can leave the theme changed, restore it by hand before the next run.
- `quick-action` is iOS only, Android has no quick actions. It opens the converter quick action
  from the app icon in the App Library, `scripts/terminate-app.mjs` closes the app first for the
  cold start. Springboard steps go after a `launch-app` of `com.apple.springboard`, and a home
  press before the swipe to the library, the home button alone can land on the library already.
- `deep-links` opens `ambito-dolar://` links with the app running: an unknown one, the donation
  modal, the order screen, a detail with a query over another detail, a notification type that
  does not exist, the root and the converter over the customize modal. It runs on iOS only until
  it is tried on Android.
- The donate flow checks the four mock amounts and the lowest and highest price only, a purchase
  needs a store account. Appearance only switches the theme, the colors are checked by eye.
