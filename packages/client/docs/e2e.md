# E2E

Read this before adding, changing or running a flow in `packages/client/.argent/e2e/` or
touching the unattended build, `Settings.UNATTENDED` included.

- Argent YAML in `packages/client/.argent/e2e/`, one flow per file, the shared starts and gestures
  in `packages/client/.argent/e2e/fragments/`, which a folder run never runs alone. `yarn client:e2e`
  (`packages/client/scripts/e2e.sh`) checks every flow with `argent e2e check` before the builds,
  builds when needed and runs them on the iPhone 18 Pro Max simulator and on the emulator of the AVD
  with the `pixel_9_pro` profile at the same time, android printed after iOS. It boots both through
  argent, a device off before the run goes down at the end, a failed or cut run included. The
  screenshots of failed steps go to `packages/client/build/e2e/`. A tool server from before the
  simulator boot never reaches its devtools (argent #561), the script restarts it. A folder run
  skips a flow whose `requires:` names another platform. One alone, on a booted device with the
  build installed: `yarn workspace @ambito-dolar/client exec argent e2e run <name> --device <udid>`.
- New flows carry `version: 3`. `activity-toast` has none on purpose: on iOS version 3 reads the
  accessibility tree, which never holds the toast.
- Run on an unattended build (`UNATTENDED=true`, `Settings.UNATTENDED`): the developer screen in a
  Release, the activity toast, clear rates and load error flows go through it, no update toast or
  donation modal of its own. `yarn client:build:unattended`
  (`packages/client/scripts/unattended-build.sh`) writes it into
  `packages/client/build/unattended/`, the store screenshots use it too. It builds only when
  `packages/client`, `packages/core` or `yarn.lock` changed after the last one, the Apple TV swift
  aside, `--force` after an Xcode bump or a deleted source file, the change check sees neither. A
  build that is due needs CocoaPods, a JDK and `ANDROID_HOME`, a missing one stops it before the
  last builds go. It needs no `packages/client/.env`: the app runs on the fixtures, the
  widgets draw the empty text, and the donation products are the mock ones
  (`packages/client/hooks/useDonationProducts.ts`), so the flows pass with or without it.
- Device in `es-AR`, `packages/client/scripts/e2e.sh` sets it on both, by hand for a run alone (iOS
  `argent run system-settings` `language` and `region`, Android
  `adb shell cmd locale set-app-locales im.outa.AmbitoDolar --locales es-AR`). Platform differences
  go under `when: { platform: ... }`: the Android toast is outside the accessibility tree.
- Selectors by visible text, the app has no `testID`. `text` matches a case-insensitive substring,
  a row title holding the text of what it shows (`Ver toast de actividad`) needs
  `{ equals: ... }`, an anchored regex in a flow without a version. A screen is checked by a text no
  other one has: the detail and the converter list the rates too.
- `echo` in English, the feature or behaviour checked, never the Spanish label the step taps:
  `the theme follows light and dark and goes back to system`. Same in `packages/screenshots/flows/`.
- `relative-dates` turns relative dates back on first when a failed run left them off. `appearance`
  goes back to the system theme in its `shutdown:`, a failed run included, a cut one may not.
- `quick-action` opens the converter quick action from the app icon, in the App Library on iOS and in
  the app drawer of the Pixel launcher on Android, where it exists once the app was opened.
  `packages/client/.argent/e2e/scripts/terminate-app.mjs` closes the app first for the cold start.
  On iOS the springboard steps go after a `launch-app` of `com.apple.springboard`, and a home press
  before the swipe to the library, the home button alone can land on the library already.
- `deep-links` opens `ambito-dolar://` links with the app running, `cold-links` starts the closed
  app from one, the way a widget does. On Android it also opens another link and the icon over a
  killed app. Their `echo` lines list the cases.
- The donate flow checks the four mock amounts and the lowest and highest price only, a purchase
  needs a store account. Appearance checks the theme the settings show, the colors are
  checked by eye.
