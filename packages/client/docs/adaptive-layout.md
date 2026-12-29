# Adaptive layout

Read before touching `packages/client/hooks/useContentLayout.ts`, `ContentView`,
`ToastInsetPublisher` in `withContainer`, `ToastOverlay` in `NativeTabsLayout`, `Toast`, the
donate route in `packages/client/app/donate.tsx`, the mini chart in `RateView`, the detail chart
height in `RateDetailScreen`, `AnimatedSegmentedControl`, the Done button in
`packages/client/app/(modals)/_layout.tsx`, the orientation keys in `packages/client/app.config.ts`
or the orientation lock in `RootLayout`. Covers iPhone Duo (folded, open, rail on either side),
resizable iPad windows and Android tablets.

## Content column

- **`min(available, 640)`**, the same column width in portrait and landscape on every iPad. The cap
  stays below the narrowest iPad in portrait, the mini at 744, so a rotation only moves the side
  margins and never stretches the cards. The Duo open in portrait is the exception, its rail leaves
  about 600 and the column grows to 640 on a turn. Within that rule 640 was picked by eye on the Duo
  open in landscape and an Android foldable: 672 stretched the cards, 600 read narrow in landscape.
  It sits inside the band feeds and lists use elsewhere, 600 on X, Bluesky and Mastodon, 640 on
  Threads, 662 on Polaris narrow, 672 on Tailwind 2xl, and between Apple's `readableContentGuide` at
  the Medium and the default Large text size on iOS 18, 632 and 664. Apple publishes no number and
  widened that guide to 896 on iOS 26, Android 840 is a layout breakpoint, not a column width.
  Phones never reach the cap. The width only moves the mini chart rule below a column of about 400.
  Never 50% of the screen on tablets.
- **Centered in the safe area, like UIKit's `readableContentGuide`**. `ContentView` wraps the column
  (`COLUMN_STYLE`, `alignSelf: 'center'`, `width: MAX_CONTENT_WIDTH`, `maxWidth: '100%'`) in the
  `SafeAreaView` of `react-native-screens/experimental` with the left and right edges. With the rail
  on one side the column centers beside it, half the rail off the screen center.
- **Laid out natively, insets included**. On iOS the rn-screens `SafeAreaView` commits its insets
  with `unstable_Immediate` on the main thread, a rotation or a fold pads the rail in the same
  frame. Android goes through the async state update, still with no React render. It needs an
  `RNSScreen` ancestor, `InitialScreen` renders above the `Stack` and gets no side inset on iOS, a
  short centered message. It defaults to `flex: 1`, `ContentView` passes `flex: 0` or a screen
  without scroll loses its centering. `FixedFlatList` rows carry their own, FlashList mounts the
  visible ones only, Personalizar nests under `FixedScrollView` and gets one. A wrapper around the
  list shrinks the scroll view to the column. Padding from `useSafeAreaInsets`, asynchronous by its
  own docs, kept the landscape rail inset more than a second after a rotation to portrait in dev,
  the cards narrow and then stretching. The safe-area-context `SafeAreaView` is native too but its
  source queues the state update for the js thread.
- **Js insets kept on purpose**: `ToastOverlay` sits beside the per tab providers, not inside one,
  `FixedScrollView` on an Android modal and the Android donate card only pad the bottom, the iOS
  donate card its top.
- **The js width only drives decisions**, the mini chart. `useContentLayout` reads
  `useSafeAreaFrame` plus the safe area insets of the nearest provider per render, never a module
  global. A module global plus a `key` on the root `Stack` remounted the whole navigation on every
  size change and lost the tab, the detail and the converter amount on a fold.
- **A modal needs no provider of its own**: the `SafeAreaView` reads the insets of its own
  `RNSScreen`, an iPad `pageSheet` or a Duo open sheet away from the rail included.
- **A nested `ContentView` spans the column**, a negative `CONTENT_MARGIN` over the outer margin.
  The outer one already placed it.

## Toast

- **The focused tab screen publishes its insets**, `withContainer` through `useFocusEffect` into the
  `toastInset` shared state. `ToastOverlay` pads by those left and right and uses the same
  `COLUMN_STYLE`, so the toast centers with the cards. It renders beside `NativeTabs` in
  `NativeTabsLayout`, outside the per tab providers, and a transient toast can follow js. The bottom
  is the screen inset on iOS, Android adds the bar height.
- **Under anything presented over the tabs**: the modals and the donate sheet cover it on both
  platforms, so only screens under `(tabs)` publish. A different text replaces the one on screen
  and restarts its time, the same text while shown is ignored.
- **iOS**: the per tab `SafeAreaProvider` of `NativeTabs` holds the tab bar in the bottom inset
  only while the bar runs along the bottom (iPhone, iPad, Duo open portrait). The Duo folded or
  open landscape puts it in the rail, so the toast drops to the bottom edge there.
- **Android**: the tab bar is not in the inset, so the bar height is always added.

## Tab bar

- **iPad keeps the bottom bar**: iPadOS 18+ floats it on top in a regular width, without tab names
  for VoiceOver. Patched, see `react-native-screens` in `packages/client/AGENTS.md`.

## Orientation

- **No `requireFullScreen`**: it letterboxed the Duo open display and blocks resizable iPad
  windows. iPhone stays Portrait, iPad all four.
- **Android phones lock portrait in `RootLayout`, tablets rotate like the iPad.** The lock follows
  the current display, `Dimensions.get('screen')`, below 600dp on its shorter side, never the device
  type taken at launch. Not the window, the lock letterboxes it below 600dp on Android before 16 and
  it never unlocked. The lock runs on import, behind the splash, on every `Dimensions` change and on
  every `AppState` change: leaving with back can end the activity but not the JS, and the next
  activity starts unlocked. Not on mount, it can come before the activity resumes and the lock needs
  a resumed one. A foldable launched open never locked its cover display, one launched folded kept
  the lock open on Android before 16. Android 16 with target SDK 36 ignores the lock from 600dp
  anyway, so `dumpsys` keeps showing PORTRAIT there after the unlock. The unlock after an unfold and
  the lock after a fold land a js round trip late: Android before 16 briefly letterboxes the inner
  display, an app left in landscape briefly shows landscape on the cover display.

## Narrow window

- **The mini chart hides**, once `140 * min(fontScale, 1.2) + 32 > width / 2`. The 1.2 bounds only
  this rule, text has no global font scale cap since React 19 (Expo SDK 53) ignores
  `Text.defaultProps`.
- **The buy and sell pair always shows**, a long title like Mayorista truncates instead. A setting
  to show one end (Mostrar) was dropped, no window tested left the pair without room.

## Resizing without jumps

- **The detail chart measures on every layout**, it takes the live width and height over its data
  snapshot. The row mini chart takes its fixed size and draws without measuring, the card one
  measures once.
- **The detail chart height follows the width natively**, the old `moderateScale(300)` as a fixed
  `marginTop` plus a 7/3 `aspectRatio` strut, so a fold moves the scroll below it in the same frame.
  The strut needs `width: '100%'`, stretch alone gave it a smaller width there.
- **The segmented control lays out natively**, the segments flex and the tile sits in a percent
  slot, so a resize never waits for js. A new selection springs a percent `translateX` of the
  track, which spans the row, no frame lays out the row. A percent of the slot would add up its
  rounding.
- **Done in the modals is a native `Stack.Toolbar` button on Liquid Glass**, a react `headerRight`
  view in that header broke on a window resize. Its `style` carries the FiraGO family and foreground
  color of `HeaderButton.Text`, a native item inherits neither. iOS before Liquid Glass keeps
  `headerRight`.
- **Still a frame late on a live resize**: the detail chart, Victory draws an svg at a measured
  size, and the rates list in Personalizar, `Sortable.Grid` sets each row width from its measured
  container. `Sortable.Flex` takes a native width through `itemStyle`, untried here. The mini chart
  shows or hides from the js width, the change text rewraps after the column.
- **The donate route is a native `formSheet` with `fitToContents`**, it follows a fold natively.
  iOS adds the sheet bottom inset below the content, 34 on an iPhone and the Duo, about 10 on an
  iPad window docked at the bottom, none on the centered iPad card. Outside the iPad the card pads its top by
  `useSafeAreaInsets().bottom` instead of its bottom, so both ends match. The iPad and an iPhone
  with no inset keep `PADDING * 2`, the hook reads 20 on the iPad, a docked window sits 10 heavier
  below. No rn-screens `SafeAreaView`, it changes the height while the sheet presents and the
  dimming glitches. The iPad card width is UIKit's, narrower than the column. Android spans the
  window, the route draws a card at `COLUMN_STYLE` with `sheetElevation: 0` and a transparent
  `contentStyle`.
- **Tab tap scroll to top on the Duo stops one header short**, the first card under the header, a
  second tap lands right. rn-screens `rnscreens_scrollToTop` sets `-adjustedContentInset.top` with
  the header height of that moment, likely shorter while scrolled on the Duo. The status bar tap is
  the UIKit path and lands right, iPhone and iPad too. Not reproduced, only fixable with a patch.
