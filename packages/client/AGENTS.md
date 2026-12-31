# Client

Rules for `packages/client`, loaded on top of the root `AGENTS.md` once a file here is read.

## Native code

- **Both platforms CNG**: `packages/client/android/` and `packages/client/ios/` are regen by `expo prebuild`. Build output, gitignored, no hand-edit. Modify via `packages/client/app.config.ts` or a config plugin.
- **iOS widgets live in `packages/client/targets/`**, generated into the Xcode project by the `@bacons/apple-targets` plugin. Source, committed. `packages/client/targets/RateWidgets/` is the widget extension. `packages/client/targets/RateWatch/` is the Apple Watch app, `packages/client/targets/RateWatchComplications/` its launcher complication, `packages/client/targets/RateTV/` the Apple TV app. `packages/client/targets/_shared/` is the code they share. Read `packages/client/docs/ios-widgets.md` before touching it.
- **App name is `name` in `app.config.ts`**, accents included, `Settings.APP_NAME` reads it. `packages/client/targets/RateWatch/expo-target.config.js`, `packages/client/targets/RateWatchComplications/expo-target.config.js`, `packages/client/targets/RateWatchComplications/RateWatchComplications.swift` and `packages/client/targets/_shared/LaunchAppIntent.swift` repeat it by hand.
- **After a version, dep or SDK bump**: `yarn run client:prebuild -p ios`, nothing else, with `APPLE_TV=true` in front to keep the Apple TV target. It regenerates `packages/client/ios/` and runs `pod install`, there is nothing left in there to preserve. A failed `pod install` only prints a warning and the prebuild exits 0: look for `Installed CocoaPods`. Xcode project settings live in `packages/client/app.config.ts` and each `packages/client/targets/*/expo-target.config.js`. Never `--no-clean`, see `packages/client/docs/ios-widgets.md`. Build output that looks like a code bug after a prebuild or a target rename: delete `DerivedData` before touching the source, same doc.
- **`react-native-reanimated` and `react-native-worklets` move together**: the worklets range comes from the reanimated `peerDependencies`. Both sit in `expo.install.exclude`, so `expo install` skips them. Reanimated takes a tilde, a caret lets in a minor whose worklets may ask for a newer Expo SDK and fail the ios build: read its release notes before raising it. `yarn up <package>` ignores the range, use `yarn up -R`.
- **`react-native-screens` is pinned by the root `resolutions` to a `yarn patch`** that keeps the
  iPad tab bar at the bottom: a bump of its range still installs the pinned version, so redo the
  patch on the new one and check it with `yarn screenshots ipad`. Drop the patch once
  software-mansion/react-native-screens#5274 ships in 4.x and expo-router `NativeTabs` passes it.
  `rates-bottom-inset` checks the android tab inset (#5145).
- **`expo-quick-actions` is pinned by the root `resolutions` to a `yarn patch`**: ios holds an action
  that arrives before JS observes (EvanBacon/expo-quick-actions#64), android hands the launch action
  to JS once, the JS outlives the activity. A bump of its range still installs the pinned version, so
  redo the patch on the new one. Drop the ios hunks once #64 ships, the android ones are not upstream.
  `quick-action` checks both, the widget and a font size change go by hand.
- **`packages/client/plugins/withAndroidLaunchIntent.js` patches `MainActivity`**, the reason in the
  file. It throws when the Expo template changes `onCreate`. Check recents by hand, it opens the rates.
- **The converter quick action is declared twice**: `iosActions` in `packages/client/app.config.ts`,
  and `setItems` on android only in `packages/client/hooks/app/useQuickActionsRouter.ts`, the plugin
  has no static android actions. Called on ios it would list the action twice.
- **`@bacons/apple-targets` is pinned by the root `resolutions` to a `yarn patch`** that adds the
  `tv` target type of `RateTV`. A bump of its range still installs the pinned version, so redo the
  patch on the new one. Drop the patch once the library ships a tvOS app type, see
  `packages/client/docs/ios-widgets.md`.
- **A local release build uploads to the production Sentry project** when `SENTRY_AUTH_TOKEN` is in
  the environment, source maps and debug symbols on both platforms plus the R8 mapping on android.
  Set `SENTRY_DISABLE_AUTO_UPLOAD=true` for a local one.
- **An `Alert` carries one sentence as its title and an empty message**, under two lines because
  RN's `DialogTitle` caps it there and ellipsizes. Moving the copy to the message is not the way out,
  RN always sends a title key and an empty one still costs its band.
- **Android nav bar (edge-to-edge)**: imperative `NavigationBar.setStyle` in an effect in `packages/client/components/RootLayout.tsx`, never the `<NavigationBar />` component. Read `packages/client/docs/android-navigation-bar.md` before changing it.
- **Splash hides one task after the content lays out**, `packages/client/components/RootLayout.tsx`. The root lays out with an empty tree and a layout event only means yoga measured. It hides one `requestAnimationFrame` after the content layout, a second nested frame gains nothing.

## Lint

- No `lint` script in the client, lint from the root, `yarn eslint "packages/client/<path>"`.
- React Compiler rules are off on purpose (`react-hooks/{immutability,refs,set-state-in-effect,purity}`):
  they false positive on Reanimated `.value` and on intentional ref and effect patterns. Fix a real
  prop reassign, do not mute those rules.

## React Compiler

- `experiments.reactCompiler` memoizes every render it compiles, a render reading outside props,
  state and hooks keeps its first output: the clock (`'relative'`, `.calendar()`, `Date.now()`),
  `Dimensions.get`, `PixelRatio`, a module variable. A hook called only to re-render
  (`Helper.useNow();`) does not refresh it. Read the value from the hook, or `'use no memo'` in that
  component. The lint does not catch it.
- The compiler skips an anonymous component, name it: `const Name = (...) => {}` then
  `export default Name`, lint `import/no-anonymous-default-export` enforces it. A HOC inner
  component stays anonymous (`withRates`, `withAxisDimension`) unless it sits in every screen:
  `withContainer` names `WithContainer` so the compiler takes it.
- It also bails out on: a hook read off an object (`getKind(kind).useItems`, call
  `useKindItems(kind)`); an inline conditional computed key (hoist it to a module const); a
  `.value =` write to a shared value from props; a manual memo
  that leaves a dep out (`RateRawDetailScreen` `chartStats`, keep its memos); a `try` with
  `finally` (chain the promise `.finally()`).
- The detail chart memo `new_stats` is load bearing, it feeds the uncompiled `withAxisDimension`
  `reloadKey`; dropping it remounts the measuring text every render.

## Copy register

Any user facing string follows `packages/client/docs/copy-register.md`: voseo, error shapes, vocabulary.

## Store listing

Store description and the "What's New" entry follow `packages/client/docs/store-listing.md`. The
store screenshot flows in `packages/screenshots/flows/` reach screens by tab and row names, a
rename breaks them, see `docs/store-screenshots.md`.

## Store submit

`yarn client:build --platform all --auto-submit` submits each build with the submit profile of the
same name in `eas.json`, only `production` exists: iOS to TestFlight, Android as a draft on the
production track, rollout by hand. On the production track a submit profile without `releaseStatus`
defaults to `completed`, a full rollout. The App Store Connect key and the Play service account stay
on EAS servers, never commit them. The script runs `--non-interactive` so the build takes the
credentials stored on EAS and never logs in to Apple, whose login fails at random
(expo/eas-cli#2651) and asks for the team. `--non-interactive` needs `--platform`. Renewing a
certificate or profile is `yarn workspace @ambito-dolar/client exec eas credentials`.

## Adaptive layout

Read `packages/client/docs/adaptive-layout.md` before touching `ContentView`, `useContentLayout`,
the toast insets in `withContainer`, `ToastOverlay` in `NativeTabsLayout`, `Toast`, the donate
route in `packages/client/app/donate.tsx`, the mini chart in `RateView`, the detail chart height in
`RateDetailScreen`, `AnimatedSegmentedControl`, the Done button in
`packages/client/app/(modals)/_layout.tsx` or the orientation keys and the orientation lock in `RootLayout`.
iPhone Duo, resizable iPad windows and Android tablets break there without showing on a phone. Side
insets come from the `SafeAreaView` of `react-native-screens/experimental`, an experimental API:
after a `react-native-screens` bump rotate and fold the Duo once.

## Donation modal

Read `packages/client/docs/donation-modal.md` before touching the flow, donor re-asks or the
Developer screen bypass.

## Rate updates

Everything that keeps the rates in sync is in
`packages/client/components/withRateUpdates.tsx`, the interval math in
`packages/client/utilities/Polling.ts`, contract in `docs/product-policies.md`.

- **Do not put a "no network, do not bother" check in front of `fetchRates`.** The failed attempt
  is what arms the connectivity listener, and `isConnected` is wrong in both directions.
- **`reloadWidgets()`, `reloadAllTimelines()` and `registerApplicationDownloadRates` hang off the
  `updated_at` change and not off the poll.** A reload can cost a `/fetch`, android collapses a
  burst within 10s and ios within 60s, and the last one feeds the user visible "Actualizaciones"
  counter which would then count polls.
- **The open mark is taken on the native `AppState` event, the window check in `announceUpdate`
  only.** It stamps the landing, waits for `active` when the app is not there yet (a push tap answer
  lands first), then compares both; only the mount and the `active` event stamp the open. The unmount
  clears it: the JS outlives the android activity and a late landing would announce on the next open.
- **Do not remove the seeding `setNow` in `useTickProvider`** to stop the tick effect firing twice
  on mount. Without it the swr cache stays empty and the effect fires on every render for a minute.
- **The `enabled` argument of `useTickProvider` has to keep mirroring what `AppContainer` renders.**
  It reads `!loadingError || Helper.isValid(props.rates)`, so the interval is off only while the
  retry button is on screen. Gating it on `updated_at` instead leaves a payload that carries rates without
  one showing the main screen with no tick and no button, stale for good.

## Rates and markets

- **The shared screens tell rates and markets apart only through `getKind`** in
  `packages/client/config/kinds.ts`. A per type display rule (unit, `decimals`, `points`, `dated`,
  `inverse`, ranges) goes in its `MARKETS` catalog, never a `type ===` in a screen.
- **The views carry no formats of their own**, every caller takes its formats from `getViewProps(type)`, the web
  social card included. Rates share `RATE_VIEW_PROPS`.
- **A value that is already a percentage moves in points, everything else in percent**, the way the
  quote panels show it. The absolute difference lives in the detail's `Variación` row.

## TypeScript discipline

`tsconfig`: `strict:false`, `strictNullChecks:true` (router 58 types demand a navigator `id`
without it), `noImplicitAny:false`. Implicit `any` is fine, and real types come with the TS
migration, never as a side effect of cleaning one up.

`yarn client:typecheck` from the repo root already tells you which casts are load bearing: drop one,
run it, put it back if it fails. It cannot tell when the repair is worse than the error.

- **Never add code to remove an `any`**: no fake defaults (`= undefined`/`= false`), fake fields
  the object never sets, or optional params (`_theme?`) the method ignores. Never swap one for two.
- **Never force a type in its place.** If `:any` is the only annotation tsc needs, that is the
  annotation: no `:View`, no `:TextInput`, no `<{x:number;y:number}>`.
- **`Settings` (`packages/client/config/settings.ts`) is `any`.** Dropping it is 12 typecheck errors
  and the repair that passes is the wrong one: never wrap callsites as `(Settings as any).foo`,
  `Settings.foo` already returns `any`.
- An exported component's `({a,b}:any)` stays, dropping it forces every prop required. Only internal
  same-file helpers lose it.

## React Native

- No global nav/state refactors for small tasks.
- Preserve iOS/Android behavior and the web social captures. Date/time + formatting via `@ambito-dolar/core` helpers.
- **Android modal bottom inset**: native-stack modals lack the bottom safe-area inset, content slips under the transparent nav bar. `FixedScrollView` pads it when `ModalContext` is true.
- `isModal` computed once in `withContainer` from the navigator id (`/(modals)`, the layout path) and published as `ModalContext`. Components read the context, never a prop: a forgotten prop hid the ios dark press underlay on the modal card. The tab check reads the parent id (`/(tabs)`), router 58 tab state has no `type` on first render. Renaming a group breaks its check, the ids are compared as literals.
- **Every `Touchable` of gesture handler carries `accessible` and `accessibilityRole="button"`**, it
  sets neither on native, unlike `Pressable`. The row then reads as one label with its texts joined
  by a space on iOS and `, ` on Android, the e2e flows match on it.
- **Every haptic goes through `Helper`**, the android system one, never the raw vibrator of
  the `expo-haptics` ios calls, harsh on some phones. Silent below the constant's api level, only
  `Helper.notificationHaptic` falls back to the vibrator, see `docs/product-policies.md`.
- **A component that only publishes shared state takes `Helper.useSharedSetter`.**
  `useSharedState` reads `data`, swr subscribes the caller, and a hoc or a screen holding only its
  setter re-renders on every publish. An effect that only runs on the tick sits in a leaf
  (`RatesTick`, `UsageDayTick`, `GeneralNote`, `RelativeTimestamp`), so the 60s tick never
  re-renders the hoc chain, the screen or the rate cards.

## Navigation centralization

- **All `router.X` calls in `packages/client/utilities/Navigation.ts`.** Never import `router` from `expo-router` elsewhere. Screens/components import only `Stack`, `Slot`, `Redirect`, `useNavigation` (setOptions, isFocused, getId, getParent, a POP_TO_TOP targeted at its own stack), `useLocalSearchParams`, `useFocusEffect`, `useScrollToTop`, `useCanGoBack`, `useSegments`, `ThemeProvider`, `DarkTheme`, `DefaultTheme`, plus `NativeTabs` from `expo-router/native-tabs` and `HeaderButton` from `expo-router/react-navigation`.
- **`(tabs)` in `packages/client/components/RootLayout.tsx` has `animation: 'none'`.** The Stack
  mounts on `packages/client/app/index.tsx`, at launch and again when `AppContainer` brings it
  back (rates cleared, locale reload), and its redirect runs after the first commit since router
  58, so the replace would slide the whole app in. Static plugin `redirects` and `+native-intent`
  only see incoming links, never the remount.
- **A widget link to another type pops to its list first.** Router 58 pushes a link to another
  `[type]` over the open one, on purpose in https://github.com/expo/expo/pull/51649, a links-only
  replace is requested there. So while `openDetails` in `packages/client/utilities/Navigation.ts`
  holds another type for that list, `packages/client/app/+native-intent.ts` calls
  `goToDetailFromLink`, which runs `dismissTo` to the list, then `navigate` to the detail, and drops
  the link. Never `dismissTo` the detail itself: it overwrites the params of the open one, reported
  as a bug in https://github.com/expo/expo/issues/53292, and a reused screen can get its first
  params back, https://github.com/expo/expo/issues/52474, proposed fix in
  https://github.com/expo/expo/pull/51759. No detail or the same one passes the link through,
  redirecting it re-pushes the open detail and resets its range.
- **`instant` drops the slide only when a detail replaces another.** `goToDetailFromLink` sets it,
  the `[type]` options in both `_layout.tsx` read it as `animation: 'none'`. Without it they leave
  `animation` out, an explicit `'default'` overrides the `'none'` the router sets on a tab change.
  `RateDetailScreen` sets `'default'` 1 s after it mounts, or the way back has no slide. A timer
  because android sends no `transitionEnd` when the detail opens under another tab or a modal. 1 s
  because ios pushes only once the modal is gone. Once a link can replace the open detail, drop
  `instant`, `openDetails`, `goToDetailFromLink` and the redirect together.
- **An open donation modal drops every link.** While `packages/client/app/donate.tsx` is mounted
  `donationModal.open` drops them in `packages/client/app/+native-intent.ts`, and every push tap and
  quick action in `goToRatesWithPopToTop` and `goToConversionWithFocus`, see
  `packages/client/docs/donation-modal.md`.
- **An unknown link or a link to the root leaves the user where they were.**
  `packages/client/app/+not-found.tsx` re-exports `packages/client/app/index.tsx` and replaces the router
  "Unmatched Route" screen. `index` goes back when there is a screen below, a `Redirect` there would
  stack a second `(tabs)`, and redirects to `/rates` when nothing is below (launch, rates
  cleared). Both run with `animation: 'none'` in `RootLayout.tsx`, a slide shows a blank
  screen. `+not-found` is never tracked, `useNavigationTrackingRouter` skips its dev warn.
- **A link never opens a modal it cannot close.** `packages/client/app/+native-intent.ts`
  redirects `donate`, a cold start `customize-` modal and `customize-rates/order`, the reason
  next to each rule. `(modals)` has no anchor on purpose, one would put the rates list under
  `customize-markets`.
- **`SplashScreen` comes from `expo-splash-screen`, never from `expo-router`.** The router ships its own wrapper marked `@hidden`.
- Helpers: `goToX` (nav), `dismissToX` (pops to a route already open), `goBack` (guarded).
- **A new route goes into `SCREENS` in `packages/client/hooks/app/useNavigationTrackingRouter.ts`**,
  development warns `Untracked screen` otherwise.
- New route to a `goToX` helper. Modal variant = separate helper (`goToDonate` settings tab vs `goToDonateModal` root modal). Use `router.navigate` not `push` (dedupes, prevents double-tap stacks). A push tap or quick action helper uses `router.dismissTo`, `navigate` from a modal stacks a second `(tabs)`.
- A one shot intent param carries a newer timestamp per request (`goToConversionWithFocus`), the screen acts only on a newer one: `dismissTo` into a stack not mounted yet passes it nested and the router brings it back after clearing it, on ios with `navigation.setParams` too.

## Tests

- AVA in `packages/client/test.js`, run alone with `yarn workspace @ambito-dolar/client test`.
- It loads `packages/client/utilities/Polling.ts`, `packages/client/utilities/Donation.ts`,
  `packages/client/utilities/Customize.ts` and `packages/client/utilities/History.ts` (the history
  drops of `packages/client/reducers/rates_reducer.ts` and the chart `closeOnPrevious`) in plain
  Node, no Metro, and Node loads the `.ts` without a build. They import at most lodash and
  `@ambito-dolar/core`, a `react-native`, Expo or `@/` import there breaks the test, and lodash goes
  in as `import _ from 'lodash'`, a namespace import has no `chain` under Node. What needs the
  store or a native module lives in a hook.
- No `"type": "module"` here, like the official Expo template. `@bacons/apple-targets` `require`s
  each `packages/client/targets/*/expo-target.config.js` and reads `.type` without unwrapping
  `.default`, so it cannot be ESM. The `test` script mutes `MODULE_TYPELESS_PACKAGE_JSON` instead.

## E2E

Read `packages/client/docs/e2e.md` before adding, changing or running a flow in
`packages/client/.argent/e2e/` or touching the unattended build, `Settings.UNATTENDED` included.
