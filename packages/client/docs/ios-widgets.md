# iOS widgets

Read before touching `packages/client/targets/`, `expo-target.config.js`, or the widget Swift.
`packages/client/ios/` is generated and gitignored; nothing in it is a source of truth.

## Layout

```
packages/client/targets/
  _shared/                             every target: app, widget, watch app, complications and tv app
    LaunchAppIntent.swift              the Control Center control, one intent per platform
    Intents.swift                      AppEntity, AppEnum, RateTypesIntent and its five intents
    Helper.swift                       the rate and market lists, mirrored by Format.kt on android
    Rates.swift                        getRates, RateValue and lookupRateValues, the formatting
    Settings.swift                     the app settings keys, order and visibleRates, watch and tv
  RateWidgets/
    expo-target.config.js              everything the pbxproj used to hold by hand
    Info.plist                         hand managed, the plugin never rewrites it
    RateWidgets.swift                  views, RateTypesProvider, @main WidgetBundle
    FiraGO-Regular.otf                 symlink, see below
    Assets.xcassets/                   symbolset committed, colorsets generated
  RateWatch/
    expo-target.config.js              type watch, icon from the app icon
    Info.plist                         hand managed, ApiUrl and UIAppFonts
    RateWatchApp.swift                 views, settings sheets, @main App
    FiraGO-Regular.otf                 symlink, same as the widget
    Assets.xcassets/                   colorset and appiconset generated
  RateWatchComplications/
    expo-target.config.js              type watch-widget, embedded in the watch app
    Info.plist                         widgetkit extension point only
    RateWatchComplications.swift       the launcher complication and control, @main WidgetBundle
    Assets.xcassets/                   symbolset of file symlinks to the widget one
  RateTV/
    Assets.xcassets/                   hand made brandassets, layered icon and top shelf images, Logo of the Ajustes layout
    expo-target.config.js              type tv, the bundle id of the iPhone app
    Info.plist                         hand managed, RatesUri, HistoricalRatesUri, RevenueCatApiKey, UIAppFonts
    RateTVApp.swift                    Cotizaciones and Indicadores card grids, Ajustes, @main App
    pods.rb                            RevenueCat and the tvOS pod minimum
    FiraGO-Regular.otf                 symlink, same as the widget
```

The complications symbolset is one symlink per file. A symlink on the symbolset folder compiles no
`Assets.car`: the icon shows as a question mark in the control and is missing from the complications.

`@bacons/apple-targets` links the folder as a `PBXFileSystemSynchronizedRootGroup`: Xcode globs it
at build time, so **any file dropped in becomes part of the target** and Swift-only edits need no
prebuild. Adding, renaming or removing a file in `packages/client/targets/_shared/` does.

**Names follow one pattern**: the folder names the thing (`RateWidgets/`, `RateWatch/`), the main
file is named after its `@main` type, `name` adds the product kind (`RateWidgetsExtension`,
`RateWatchApp`), `RateWatchComplications` keeps it bare, its folder only has to sort after
`RateWatch/`. The widget side is published identity: a new bundle id `.RateWidgets` or
`.watchkitapp.complications`, or a new widget `kind` (`LaunchComplication` included), drops what
users placed, a new `name` changes the module the saved intents point at.

The intents live in `packages/client/targets/_shared/` so the **main app target compiles them
too**, which the plugin README asks for. Moving them out does not fix missing AppIntents metadata,
it only drops the app's copy.

**Deployment target is 17.0**, above the app's 16.4, because `AppIntentConfiguration` requires it.
Deliberate, it costs widgets on iOS 16.4 to 16.7 only. The five `WidgetConfigurationIntent` carry
`@available(iOS 17.0, *)` for the app target; the entity, the enum and the queries are iOS 16 API.

## Traps

**The font is a symlink** to the `packages/client/assets/fonts/FiraGO-Regular.otf` `expo-font` puts
in the app, never a copy. An extension loads fonts only from its own bundle (measured on device):
the file in the target folder, `UIAppFonts` in the target `Info.plist` and
`Font.custom("FiraGO-Regular", ...)` are all required, missing either of the first two falls back
to the system font silently. Survives EAS (simulated upload), `packages/client/assets/` ships.

**`Assets.xcassets` is compiled whole, only part of it is source.** Anything in the folder lands in
`Assets.car`. `AppWidgetIcon.symbolset` is hand made and committed, WidgetKit picks it up by name:
no target config entry, never in `images:` or the SVG lands twice. The colorsets and the watch
appiconset are plugin output, rewritten every prebuild, ignored by git and EAS.

**`colors:` owns the colorset and the build setting together, one cannot stay without the other.**
Per name it writes the colorset each prebuild, and `with-xcode-changes.js` sets
`ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME` /
`ASSETCATALOG_COMPILER_WIDGET_BACKGROUND_COLOR_NAME` only while the entry exists. Drop `$accent` and
the colorset survives but the gallery button goes black; the symbolset trick has no equivalent here.

**The hex in `colors:` is p3, not sRGB.** `with-ios-colorset.js` always emits
`color-space: display-p3`, so `#007AFF` goes in as `#3478F6` and `#0A84FF` as `#3B82F7` or the tone
comes out visibly off. A system color reference (`{"platform":"ios","reference":"linkColor"}`) was
tried, the next prebuild overwrote it. Doing it properly needs our own config plugin after
`apple-targets`, not worth a difference that only shows under increased contrast.

**Never pass `--no-clean`**, cleaning is the default. Upstream issues 201 and 202 report it
crashing the plugin and duplicating targets; not reproduced here.

**Extension reports `CFBundleDevelopmentRegion = en`.** `GENERATE_INFOPLIST_FILE` synthesises it
from project level `developmentRegion`, no Expo option exposes that and the target `Info.plist`
cannot override it (measured twice). Harmless, every string is a Swift literal and the store
listing still reads Spanish. Localizing needs a config plugin.

**No `icon` in the RateWidgets target config**, so the extension inherits the project level
`ASSETCATALOG_COMPILER_APPICON_NAME`. Fine with a plain PNG app icon, revisit before moving to an
Xcode 26 `.icon` bundle. Upstream issue 159.

**Every parameter, rates and markets, is non optional, each collection with its own query.**
`[RateType]?` is what Xcode's converter emits and with it the editor opens on three "Seleccionar"
rows while the widget renders fine off the intent `types` fallback. Dropping the `?` and giving the
parameter its own query fixes it, and is the whole reason a fresh widget opens on its defaults:

```swift
@Parameter(title: "Cotizaciones", size: [...], query: ListRateTypesQuery())
var rateTypes: [RateType]
```

Apple states it in `widgetkit/making-a-configurable-widget`: "If your widget includes nonoptional
parameters, you must supply a default value... A second option is to use a query type that
implements `defaultResult()`." `DefaultValue` is an associated type, one per query, so Lista and
Brechas each need their own `EntityQuery` to keep their own defaults. Per parameter queries exist
for collections, declared in `AppIntents.swiftinterface`.

The single rate parameter opened on Oficial while still `RateType?`, why was never established. It
is non optional too for symmetry, but its upgrade path was never re-tested from an App Store
build, the collections were. A widget that loses its rate after an update, look here
first.

**The non optional warning is deliberate, do not silence it with `?`.** The metadata processor
prints, twice per parameter:

```
Encountered a non-optional type for parameter: rateTypes. Conformance to the following AppIntent
protocols requires all parameter types to be optional: ... AppIntents.WidgetConfigurationIntent
```

Making the parameter optional is what breaks the defaults. The risk it points at does not happen,
tested on device with four widgets, two hand configured and two on defaults: a widget configured
under the SiriKit build keeps its rates after updating onto the non optional parameter. Re-test
whenever Xcode or the deployment target moves.

**A stale `DerivedData` breaks the build output silently**, the symptom reads like a code bug.
After a prebuild the extension shipped without its AppIntents metadata and every gallery preview
rendered redacted. After a target rename the old copy shipped next to the new one and the install
failed. Delete `DerivedData` and build again before touching any source.

**The endpoint is the `API_URL` of the build environment**, never in the source. The `ApiUrl` key
of both `Info.plist` holds `$(API_URL)`, which `xcodebuild` resolves from its environment, and
`getRates` appends `/fetch`. expo run and eas pass it. A build without it, Xcode opened from the
Dock included, ships widgets and a watch app that never request, silently: they draw the stored
payload or the unavailable text.

**One provider for every widget**, `RateTypesProvider<Intent>`, reading `types`, `valueType` and
`defaultTypes` from the `RateTypesIntent` the intent conforms to. The markets widgets, Indicadores
and Lista de indicadores, reuse the rate card and list views with a `WidgetKind`, which picks the
unavailable text and the `/markets` route. They pick from `Helper.getMarketTypes()` through their
own queries and never mix with the rates, like the app tabs, so dropping them touches no rate
widget.

**`placeholder(in:)` is synchronous and must stay off the network.** Apple documents it as
returning a `TimelineEntry` immediately and `AppIntentTimelineProvider` makes only `snapshot` and
`timeline` async, so `getRates` is `async`, awaited from those two, never blocked on a
`DispatchSemaphore`. `placeholder` reads `storedRates()` only. It cannot return no rates: WidgetKit
paints the placeholder as the widget content until the first timeline lands, so an empty one shows
"Cotizaciones no disponibles" right after an install. `placeholderEntry` falls back to synthesised
values, **equal and non zero on purpose**: `SpreadWidgetEntryView` divides one price by the other
and a pair of zeros gives NaN. If revisited, install and look at the widgets before opening the app.

**Nothing serialises the five widgets**, `getRates` reads the cache at the top and writes it once
the response lands, so a concurrent reload may cost one request per widget instead of one. Never
measured. Android has no hole here, `RatesApi.fetch` is `@Synchronized` on a single thread executor.

**`@bacons/apple-targets` is in `expo.autolinking.exclude`** so its `ExtensionStorageModule`, the
App Group bridge that would let a widget render without its own request, stays unlinked. Three
things block it: the app holds `{type: {stats: [...]}}` while both widgets parse
`{type: [ts, value, change, close]}`; an injected payload and the fallback render from different sources,
so a rate gated in one corrupts a widget with no build error; and it would have to pass
`usableRates` here and `parse` on android, the choke point that keeps a malformed payload off a
widget. Taking the package out of that list also retires `packages/client/modules/widgetkit/`,
which ships `reloadAllTimelines`.

## Widget configuration

App Intents migrated from a SiriKit `.intentdefinition`. All load bearing:

- `CustomIntentMigratedAppIntent` + `static let intentClassName` on the three rate intents, none on
  the markets ones. Keeps the configuration of widgets users already placed across the update.
  Verified on device.
- `static let isDiscoverable = false`. AppIntents flips the SiriKit default: without it the five
  configuration intents show up in Shortcuts as actions named in English. `LaunchAppIntent` carries
  it on both branches.
- Every query is an `EntityStringQuery` through `RateTypeCatalogQuery`, so `entities(matching:)`
  backs the search field in every rate picker. It does not decide whether a picker opens compact or
  full screen; what does is not known.
- `entities(for:)` resolves in the order asked for. The list widget lets the user drag its rates
  and that order is the configuration.
- `@Parameter(size: [...])` replaces `INIntentParameterArraySizes`. All eight families listed as
  the `.intentdefinition` had them, only two supported, for schema parity. The markets list intent
  lists only the `.systemSmall` it renders.
- Every parameter is non optional, see Traps.

A rate retired from `Helper.getRateTypes()` no longer resolves, so `entities(for:)` drops it from
the selection. The intent `types` substitutes `defaultTypes` only when that leaves the selection
empty, otherwise the remaining rates stay. It rendered nothing before either, `usableRates` drops
unknown types before `lookupRateValues` reads them.

### The blank rows on the first open of a migrated widget

A widget carried over from the SiriKit build shows its collection rows empty the first time its
configuration sheet opens: right count and drag handles, no labels. Close and reopen and they stay.
Once per placed widget, never on a new one, and the widget renders the right rates throughout.
Accepted: the stored configuration is intact and closing the sheet untouched writes nothing over
it. Not the "Seleccionar" defect, fixed above. On the blank open the query does answer, measured
with `os_log` on device: three identifiers in, three entities out, three display representations
handed over, three empty rows drawn.

Tested on device and fallen, do not re-run:

| Candidate                                                                   | How it fell                                                        |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Lazy migration that never consults the query                                | `entities(for:)` is called on the first pass                       |
| `compactMap` dropping legacy identifiers                                    | `asked=3 -> got=3`, nothing was dropped                            |
| `AppIntentTimelineProvider.recommendations()`                               | returned two visibly different entries, the gallery showed neither |
| `static var parameterSummary { Summary() }`                                 | lands in the metadata as `actionConfiguration`, no change          |
| A custom `init()` on the intent assigning the rates                         | no change                                                          |
| `DisplayRepresentation` built without string interpolation                  | no change                                                          |
| Moving the intents into `_shared/` so the app target compiles them          | the app metadata did gain the entity and query, no change          |
| Clean uninstall plus device reboot, to rule out a stale `appintentsd` index | no change                                                          |

## Rollback

The plugin only runs at prebuild, never at runtime. If it breaks: `expo prebuild -p ios`, commit
the generated `packages/client/ios/`, drop `@bacons/apple-targets` from `app.config.ts` and
un-ignore `packages/client/ios/`. The Xcode project becomes hand maintained again.

## Watch app

`packages/client/targets/RateWatch/`, `type: 'watch'`, embedded in the iPhone app by the plugin.
SwiftUI only, nothing from the JS side reaches it, so its rows are the widget `RateValue` from
`packages/client/targets/_shared/Rates.swift` and its rate and market lists
`packages/client/targets/_shared/Helper.swift`.

- **Its data is independent of the phone, no sync**, the install is not: without
  `WKRunsIndependentlyOfCompanionApp` it needs the iPhone app, and setting it cannot be undone in a
  later build. It calls `/fetch` itself, through the phone connection when near, wifi or LTE when
  not. App Groups do not cross to the watch, a sync needs WatchConnectivity and a native module on
  the RN side.
- **Requests only while open**: on `scenePhase` `.active`, only when the stored payload is older
  than 300s, the CloudFront TTL of `/fetch`. A wrist raise reactivates the frontmost app, which
  covers coming back. No timer while open: the screen sleeps in 15 to 70s and a running timer keeps
  requesting under always on. No background refresh and no data complications, both would request
  all day with nobody looking.
- **The watch call waits for connectivity, the widgets fail fast.** `ratesSession` in
  `packages/client/targets/_shared/Rates.swift`: on watchOS `waitsForConnectivity` bounded at 15s,
  the timeout of the app fetcher in core. Away from the phone the watch brings its own wifi up
  after launch, a fail fast call kept the stored payload with no error shown. The next activation
  asks again. The widgets keep 4s request and resource, an extension that waits gets killed.
- **The model is observed in `RootView`, never in the `App` body.** A change seen at the `Scene`
  level reaches the views without the `withAnimation` transaction of `refresh()`, so the
  `numericText` rows jump instead of rolling.
- **The footer of Cotizaciones and Indicadores shows `rates_updated_at`**, the `updated_at` that
  `/fetch` carries, the same time the app settings show, not the fetch and not each row, centered
  alone, in the app `shortRelative` wording, hidden while no answer has carried `updated_at`. It
  moves only on a fetch, a `TimelineView(.everyMinute)` redraws the minutes between with no request.
  No pull to reveal it, a gesture nobody finds.
- **A newer `updated_at` plays `.success`**, the app update haptic, so a vibration
  means fresh rates. The first payload and a stored answer stay silent. No switch, the app haptic
  ignores the toast one too.
- **The pages show once there is a payload**, like `InitialScreen` in the app: before that one
  screen, a spinner or "Imposible obtener las cotizaciones." with Reintentar. Indicadores only
  shows when the payload carries markets, like `useMarketsEnabled` hides the app tab.
- **Indicadores is a page between Cotizaciones and Conversor**, the order of the app tabs.
  Personalizar hides and drags them like the app markets customization, `excluded_markets` and
  `market_types`, no Mostrar or Orden; the last one on stays on. `CustomizeSection` and
  `restoreButton` are shared with the rates settings. Rows are the rate row with the market format,
  never trimmed, a market carries its own decimals. Rows show `short ?? display` and the markets
  without `pts`, `pb` or `US$`, see `packages/client/docs/android-widgets.md`.
- **The complication only launches the app**, no `widgetURL`, one per page would fall out of sync
  the day a page goes. `RateWatchComplications`, the app icon on `AccessoryWidgetBackground`,
  circular and corner, no label, scaled to 60% of the slot because the face caps a font there, at
  75% opacity in the corner like the system launchers, nothing fetched, one entry with `.never`. The
  same extension carries the Control Center control from watchOS 26, the shared
  `LaunchControlWidget` behind `#available` in its `WidgetBundle`, with the watch branch of
  `LaunchAppIntent` that only brings the app forward. The phone control does not reach the watch,
  watchOS leaves out the controls that open the phone app. The plugin embeds a `watch-widget` in the
  first watch target it already made and targets go in folder order, so the folder sorts after
  `RateWatch/` or the extension lands in the iPhone app.
- **The widget sets the representation, the app the texts, watchOS the rest.** Rows are the two
  lines of the list widget. Settings hold the widget configuration, `excluded_rates` with the app
  key, `value_type` as the widget Mostrar parameter with its default. Restablecer is a `.bordered`
  capsule and not a red row, it also clears the order, an action at the end of a list and nothing
  destructive. Everything else is the system component with its own spacing and font.
- **The catalog is what the payload carries**, rates and markets alike, like the app
  `CustomizeRatesScreen`. The last one on cannot be turned off. Every catalog item excluded, left by
  a payload that drops the only one on, reads as none excluded in the list and in settings, so the
  watch has no empty view.
- **Order follows the app**, the `rate_order`, `rate_order_direction` and `rate_types` keys with the
  app values and texts and `getSortedRates` ported to
  `packages/client/targets/_shared/Settings.swift`, shared with the tv app, the widgets have no
  order. Personalizar keeps Mostrar, an Orden row that pushes the criteria and the direction as
  inline pickers, and the rate toggles in the manual order whatever the order shown, like the app
  customize screen: a tap toggles, a long press drags (`.onMove`) and leaves the order manual and
  ascending. Valor sorts by the value shown, the Mostrar end, the app by the higher end of the pair.
  No drawn grip, it crowds the names on 40mm, and watchOS has no `editMode`. No rate detail, it
  added little on the wrist.
- **The converter is the last page**, after Indicadores when it shows, one stack around every page
  for the titles. Horizontal on purpose: the HIG prefers vertical pages, but those go before a
  scrolling one, putting the converter ahead of the rates, and a toolbar button brings back the
  truncated title. The amount starts at 1, a tap opens a keypad sheet: watchOS has no numeric
  keyboard and a `TextField` opens the full text input. A row swaps Divisa and Peso. List floor
  40pt, both rows the same height with about the air of the list cards; the 44pt default left a
  short token in a tall platter.
- **Amounts follow one policy**, on the converter and the list. When the longest row of a list does
  not fit on one line every row drops its cents (`formatRateCurrency(cents:)`), measured with the
  cents and from the data since a List only lays out the rows on screen. A converter row still too
  long puts the amount under the name on the trailing edge, the list rows never wrap, they are the
  widget layout.
- **Personalizar is a `.topBarTrailing` button** on Cotizaciones and Indicadores, every version.
  Up to watchOS 26 it centers the time and truncates the title, 27 does not (SE 40mm), accepted for
  one layout. The system title stays in the bar whatever the display mode. Tried and dropped: a
  footer link or capsule competed with the last update, `.primaryAction` hides until a pull, a
  leading item reads as navigation and `.bottomBar` floats over the last row.
- **The title goes with the list only.** Error is a plain `VStack` the system centers, loading a
  bare `ProgressView`. `ContentUnavailableView` anchors to the top on watchOS and `.frame` does not
  move it.
- **FiraGO only for data**, the rate cards, the converter rates, its amount input and the amount
  typed on the keypad, for the arrows like the widget. Everything else is SF, FiraGO ships one
  weight and the section titles, buttons and settings lose the semibold the system hierarchy rests
  on. Sized from `UIFont.preferredFont(forTextStyle:)`. A fixed base with `relativeTo:` takes the
  iOS sizes, and `UITraitCollection` does not exist on watchOS. Every view that uses it declares an
  unread `@Environment(\.dynamicTypeSize)` so it redraws when the text size changes. The font is the
  same symlink with `UIAppFonts`, the rule in Traps applies.
- **Locale sensitive text has to force its locale**, apple-targets pins the watch bundle to `en` and
  `Locale.current` takes it. Number separators come from the region and are fine.
- **Build it alone** with `-target RateWatchApp -sdk watchsimulator` on `AmbitoDolar.xcodeproj`. The
  full app build takes the destination only, `-sdk iphonesimulator` drags the watch target onto the
  ios sdk and fails on its icon. It also needs the watchOS runtime of its Xcode, the scheme embeds
  the watch app.
- **`simctl spawn <watch> defaults write` lands outside the app container**, in the device
  `data/Library/Preferences`, the app reads it and `simctl uninstall` keeps it. Set state from the
  app and clear it with uninstall.

## Apple TV app

`packages/client/targets/RateTV/`, `type: 'tv'`, a type added by the `yarn patch` of
`@bacons/apple-targets`. A tvOS app with the bundle id of the iPhone app, so it joins its App Store
record; never embedded in the iPhone app and never registered with EAS.

- **A work in progress behind `APPLE_TV=true`**: without it the `match` of `@bacons/apple-targets`
  in `app.config.ts` leaves `RateTV` out of the prebuild, so a store build, EAS or local, never
  carries it. `packages/client/targets/RateTV/pods.rb` reads the generated project and turns its
  block abstract when the target is missing, apple-targets loads every `pods.rb` and a block with
  no target fails `pod install`. Work on it with `APPLE_TV=true yarn client:prebuild -p ios`.
- **It reads the payloads of the app, not `/fetch`**: `RATES_URI` for the cards and their week
  chart, `HISTORICAL_RATES_URI` for the longer ranges of the detail, the build env vars of the same
  name. The last stat of each type goes through `usableRates` in the `/fetch` shape, so the cards
  share the widget formatting.
- **`_shared` compiles for tvOS too.** tvOS has no WidgetKit: `LaunchAppIntent.swift` and the
  `RateTypesIntent` block of `Intents.swift` sit under `#if !os(tvOS)`. A new `_shared` file that
  imports WidgetKit or uses an API marked unavailable on tvOS needs the same guard or the tv build
  breaks.
- **Requests every 300s while in front, five times slower with `is_open` false**, the 5 minute run
  of the backend, on `.active` and in a loop that stops when the scene leaves it; whether the
  screensaver takes it out of `.active` is not measured. A tv stays on for hours, the watch rule of
  asking only on activation would leave it stale. The app redraws only on a new `updated_at` or
  `is_open`. The history is asked when a detail first leaves its payload range (6D, 6M for a monthly
  market), and again on a longer range after any new `updated_at`, where the app refetches only a
  type that changed. A longer range draws the history alone, like the app.
- **Market units like the app**: `pb`, `pts` and `US$` on the value, the ones the widgets leave out,
  repeated from `MARKETS` of `packages/client/config/kinds.ts`. `monthlyMarkets` repeats its
  `dated: 'month'` markets, a new monthly market moves there too.
- **A type the payload drops or the settings hide closes its detail**, like the app.
- **FiraGO everywhere like the app**, set once on the root with the tvOS text style sizes; list
  headers and footers keep their own font, so each one sets it, and the navigation title and the tab
  bar take it from the UIKit appearance in the App init, SwiftUI gives them no font.
- **Every card fits one screen**, four columns, for a tv left on the rates with no one scrolling;
  the tile of the tvOS market apps, the name with the week small in its corner, the buy and sell
  pair, the date and the change. The cards are navigation links with the card style, tvOS scrolls
  by focus.
- **The detail is the chart on the leading side and the app sections in a list on the other**:
  Resumen de jornada (Resumen for a market), Máximo histórico, Brechas and Fuente, with `max`,
  `max_date` and `provider` of `RATES_URI`. The spread rows are buttons with no action, like the app
  rows they do not navigate, they only take the focus so the list scrolls; with nothing focusable it
  would never reach Fuente.
- **Ajustes is the layout of the tvOS settings**, the app icon on the leading half and a grouped
  list on the other, every screen of it.
- **A new payload animates**: `withAnimation` on the refresh and `numericText` on the value, change
  and fixed date, like the watch.
- **Ajustes follows the app groups**: General with Cotizaciones and Indicadores, each a customize
  screen with one list in the manual order like the watch and Restablecer, Cotizaciones also Orden,
  and Fechas relativas (`use_relative_dates`, on by default, the `shortRelative` of the app ticking
  every minute), a row that switches it, and Soporte y difusión with Donar and Versión. It keeps the
  keys and values of the app and the watch: `excluded_rates`, `excluded_markets`, `rate_order`,
  `rate_order_direction`, `rate_types`, `market_types`. The markets take the manual order only, like
  the app. Each row has two buttons like the Infuse reorder: the item shows or hides it, and the
  grip picks it up, up and down move it through `onMoveCommand` while the other rows and Restablecer
  are disabled and the focus stays on it, and a click or Menu drops it. A list row merges its
  buttons into one focus item, so they take a button style with the focused look and the corner
  radius of a native settings row. A tvOS list has no drag, and a long press does not open a context
  menu in the simulator. A move leaves the order manual and ascending, like the app. The lists are
  clipped to their frame, tvOS draws them past the frame for the focus and the rows would pass under
  the title.
- **The icon is the `App Icon & Top Shelf Image.brandassets` of
  `packages/client/targets/RateTV/Assets.xcassets`**, committed, the name the patch sets as
  `ASSETCATALOG_COMPILER_APPICON_NAME`. tvOS wants a layered icon for its parallax, so its two
  layers are the background and the foreground of the android adaptive icon; a change to the app
  icon redraws them by hand.
- **RevenueCat comes from `packages/client/targets/RateTV/pods.rb`**, the hook apple-targets loads
  into the Podfile, with no version so it resolves to the one `react-native-purchases` pins. Its
  `post_integrate` raises the tvOS pods to the target minimum, a podspec minimum below what Xcode
  builds fails the build. CocoaPods takes one hook of each kind: the app owns `post_install`, and
  a second `pods.rb` with `post_integrate` breaks `pod install`.
- **EAS does not build it**: in a CNG project eas-cli builds the scheme of the app name only, and
  `.easignore` keeps the folder out of the upload. The day EAS builds it drop that line first, a
  missing folder makes no target and no error. Build it locally
  after the `APPLE_TV=true` prebuild, with the env vars of `packages/client/.env` exported:

  ```bash
  xcodebuild -workspace packages/client/ios/AmbitoDolar.xcworkspace -scheme RateTV \
    -destination 'generic/platform=tvOS Simulator' build
  ```
