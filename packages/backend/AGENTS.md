# Backend

Rules for `packages/backend`, loaded on top of the root `AGENTS.md` once a file here is read.

SST v4, Lambda handlers.

- API handlers go through `Shared.wrapHandler(...)` and answer with `Shared.serviceResponse(...)`.
- ESM (`"type": "module"`): imports follow Node semantics in esbuild and in the AVA test. Relative
  imports and package subpaths (`semver/functions/lt.js`) carry their `.js` extension. A CommonJS
  default import gets `module.exports`: lodash is `import _ from 'lodash'`, a package compiled with
  `__esModule` is imported by name.
- Public response shapes are contracts: the client, the website and both widget implementations
  read them. A `/fetch` change reaches the ios widgets first, see
  `packages/client/docs/android-widgets.md`.
- **The `GET /fetch` lambda in `infra/api.ts` is a kept fallback**, CloudFront serves `/fetch` from
  S3 in front of it and the lambda takes over if CloudFront goes. Both build the body with
  `getFetchStats` in `shared.js`, each stat cut to the date, value, change and close the widgets and
  the watch app read, plus `updated_at` for the watch footer. The S3 object is only rewritten on an
  `is_updated` run, the only one that moves `updated_at`, so a body change shows after the first
  update following the deploy, not on the deploy.
- `is_open` in the rates payload drives how often the client asks for rates. Dropping it or changing
  its meaning fails silently, see `docs/product-policies.md`. It must not go into `/fetch` while
  `storeFetchJsonObject` is gated on `is_updated`: a gated write leaves it stale on exactly the
  close and the open, the two runs that move it without new rates. Anything that writes the rates
  payload outside `Process` has to carry the flag over,
  `packages/backend/src/routes/update-rates.js` reads the stored one for that, and the stored
  `markets` when the body has none.
- **Markets live in `quotes.json` under `markets`, in both historical-quotes files and in `/fetch`,
  nowhere else.** `/fetch` carries them flat next to the rates for the widgets and the watch app,
  so an id never repeats between the two, a core test fails otherwise. `rates*.json`, `rate-stats`,
  the realtime board and `notify` stay rates only. The legacy files pick a fixed list
  (`LEGACY_RATE_TYPES`, `V5_RATE_TYPES` in `packages/backend/src/libs/shared.js`), so a new rate or
  market never reaches them. A new market enters core `getAvailableMarketTypes` and
  `getDataProviderForMarket` in `shared.js` with the processor change, or the client hides it and
  the detail names the wrong source. It also enters the widget and watch lists, `Helper.swift` and
  `Format.kt`, or `packages/client/test.js` fails. A bcra one only adds
  its series id to `BCRA_MARKET_IDS` in `shared.js`, the processor, the source name and the
  backfill read it.
- **A market identity is its source date read in the market zone.** `getListedMarkets` passes
  `timezone: getTimezoneDate().utcOffset()` to `chrono`, without it a lambda in utc reads a
  `DD-MM-YYYY 00:00` as the day before and the hash depends on where it runs.
- **The repair routes rewrite history.** `/update-rates` keeps each type's history before the
  body's first stat and replaces the rest with the body, so a body older than the stored
  `quotes.json` loses every day after its last stat; build it from a download taken after the 18:00
  close. Types the body does not carry stay as they are. `/update-historical-rates` replaces
  `full-historical-quotes.json` with the body, no merge, and regenerates `historical-quotes` and
  both legacy historicals from it.
- **A backfill or a dropped type goes through `packages/backend/scripts/backfill-history.js`, never
  the routes by hand.** Read `packages/backend/docs/backfill-history.md` first: deploy before
  running it, the seed hash follows the deployed processor.
- **`puppeteer-core` and `@sparticuz/chromium` move together or not at all**, both only used in
  `packages/backend/src/libs/chrome.js`. A mismatch fails when the social lambda launches Chrome,
  which surfaces as a missing post and not as an error. The chromium README prescribes the check:
  match the Chrome major that puppeteer ships, from https://pptr.dev/supported-browsers, to the
  chromium package major.
- **A function that loads `packages/backend/src/libs/chrome.js` pins `architecture: 'x86_64'`**
  in `infra/subscribers.ts`, every other one takes arm64 from `infra/defaults.ts`. The
  `@sparticuz/chromium` npm package ships x64 binaries only, arm64 builds come from its GitHub
  releases through `@sparticuz/chromium-min`, a migration and not a bump.
- **One `timeout` in `packages/core` and no per call override, the bcra aside.** Every source was
  measured, only one is above a second.
  The bcra stalls about 20s at times: `getBcraMarket` turns the per attempt timer off and sets
  `totalTimeout`, one budget over ky retries and the body read. `totalTimeout` alone still inherits
  the 15s. A body read with `.then(r => r.json())` sits outside that timer, the `.json()` shortcut
  gets one of its own.
- **ky retries neither a timeout nor a parse.** A hung source costs one attempt and not three, and
  a malformed body fails the call where a `promiseRetry` around the parse would have asked again.
  `getHolidays` took that trade so six attempts could not outlast the minute `Process` gets.
- **ky skips POST and PATCH.** `promiseRetry` covers what ky cannot reach: the 429 in
  `packages/backend/src/subscribers/notify.js`, the media still processing in
  `packages/backend/src/libs/social/instagram.js`, and the social targets in `shared.js`. Retrying
  a publish can repeat it. With lambda retries off in `infra/defaults.ts`, that and the default
  retry of the sns client in `shared.js` are the only ways a post goes out twice.
- **The expo push retries a 429 only, never a 5xx.** The sdk gives up on a 429 after two retries,
  the `promiseRetry` around each chunk asks again. Expo's docs retry a 5xx too (`expo/expo#18650`),
  but a 503 "connection termination" or a 504 can come after expo already sent the chunk, and there
  is no idempotency key to catch the duplicate, so the chunk is dropped. The ticket count error is
  out for the same reason, thrown after expo accepted the push and carrying no `statusCode`.
- **An unknown social target is dropped without a word.** `triggerSocials` compacts away whatever
  the switch did not match, and the route already answered 200 over SNS before any of it runs.
- **Every lambda timeout in `infra/` is twice its observed duration and says so.** Move the pair
  together.
- **What survives a slow source is the `catch`, not the timeout.** `getRate` catches and
  `getObjectRates` compacts the hole, so one slow source costs one rate. `getBusinessDay` falls
  back to `holidays.json` in the bucket when the source fails, an empty list or a bad date counts
  as failing, and throws uncaught, costing the whole cycle, only when the copy is missing or
  unreadable too. While the source answers a storage error only logs, and an unreadable copy is
  never overwritten. A lambda killed after `storeRatesJsonObject` leaves S3 written and the
  push unsent, which is worse than dying before it.
- **`holidays.json` is the only record of past holidays**, the source drops them as it goes. It
  holds `[{ date: 'YYYY-MM-DD', name }]` sorted by date, our keys, not the source's.
  `mergeHolidays` in `shared.js` keeps every stored past day as it was and follows the source
  from today on, an upcoming day the source drops leaves the copy. `storeHolidays` puts only when
  the merge changes it. Never rewrite it by hand: the object is gzipped, a console upload without
  it is unreadable. Deleting it rebuilds it from the source on the next check, without the past
  days.
- **Do not reorder `packages/backend/src/subscribers/process.js`.** `storeRatesJsonObject` -> `updateRealtimeData` -> `notify` is
  load bearing, a push landing before the board is written shows stale rates to the clients still
  on it. Inside `storeRatesJsonObject` the history lands before every other object, a client asks
  again for the history of each type the new rates changed, and a failed one leaves the rates for the
  next run.
- **Rate math lives in `packages/backend/src/libs/shared.js`, AVA tested**: `getNextRateStat`
  (close, pct, notify threshold), `getVariationThreshold` (threshold per type), `hasRatesFromToday`,
  `getNotifications` (which pushes), `addStat` /
  `mergeHistoricalStats` (payload and historical file), `getBodyMessage` / `getSocialCaption` (push
  and social text). `process.js` only hashes, passes `getVariationThreshold` and logs. The
  historical file keeps one year, the client draws it as `1A`.
- **Remove `updateInstantData` before 2027-08-31**, the day InstantDB cloud shuts down. It carries
  no timeout of its own and runs before `notify()`, so a hung sdk eats the one minute `Process`
  budget and stops push and socials for everyone.

## Tests

- AVA in `packages/backend/test.js`, run alone with `yarn workspace @ambito-dolar/backend test`.
- It loads `packages/backend/src/libs/shared.js` and what it imports in plain Node, unbundled.
