# Core

Rules for `packages/core`, loaded on top of the root `AGENTS.md` once a file here is read.

A change here reaches the client and the backend.
Logic only one package calls lives in that package, see its `AGENTS.md`.

- **`fetch` and `promiseRetry` have consumers on both sides.** `promiseRetry` reads as backend only
  and is not: the client retries the expo push token with it straight from core in
  `packages/client/actions/index.ts`. The `timeout` on the ky instance is what the client waits out
  on a hung socket before its retry button appears.
- **Read a body with the ky `.json()` shortcut, never a native `response.json()`.** ky drops its
  timer once the headers land, so the native read has no deadline and a hung stream leaves the
  await pending for good. On the client that also strands the in-flight guard in
  `withRateUpdates.tsx`, and then not even the retry button gets through.
- **moment-timezone loads without data, only `America/Argentina/Buenos_Aires`.** `index.js` imports
  `moment-timezone/moment-timezone.js` and adds the packed entry from `data/packed/latest.json`. A
  bare `moment-timezone` import anywhere in client or backend brings every zone back into the
  bundle. Another zone converts nothing until its entry is added. A tzdata bump that changes
  Argentina fails the test, copy the new entry to `index.js`.
- **A stat timestamp is ISO 8601 with its offset** (`2026-11-24T18:00:00-03:00`), every writer
  stores it so. `getStatsInRange`, `mergeHistoricalStats` in `packages/backend/src/libs/shared.js`
  and `packages/client/utilities/History.ts` read it with
  `Date.parse`: an epoch number parses as NaN and falls out, a bare date reads as UTC midnight, a
  day early in Buenos Aires. A series is strictly
  ascending, the raw detail reverses it for newest first.
- **`getNumber` truncates, after rounding at `maxDigits + 4`.** Every numeral formatter goes
  through it, so a product or a difference (`10 * 1000.42`, `1005 / 1000 - 1`) needs no `_.round`
  for its residue, a call site rounds only where the value decides a sign, an arrow or a color.
  The widgets and the watch do the same in `Format.kt` `truncate` and `getNumber`, and
  `packages/client/targets/_shared/Rates.swift` `formatRateCurrency` and `getNumber`, keep the
  three in sync. Ties go half
  up on every side (`roundHalfUp` on ios, its `.rounded()` sends a negative half away from zero).

## Tests

- AVA in `packages/core/test.js`, run alone with `yarn workspace @ambito-dolar/core test`.
- Simulate a device timezone with `moment.tz.setDefault`, after `moment.tz.add` of that zone from
  `latest.json`. Setting `process.env.TZ` inside a test does nothing, AVA runs it in a worker
  thread.
