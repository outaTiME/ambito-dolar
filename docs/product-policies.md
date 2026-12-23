# Product policies

Read before gating a new rate, touching the rates polling, its payload or the update toast and
haptic, or changing the push body or the social caption.

## Rate rollout gating

New rate in development before stores approve client release:

- Backend `packages/backend/src/subscribers/notify.js`: add rate type to socials `_.omit(current_rates, [...])` so socials don't publish before clients render. Mark `// TODO: remove once vX.Y.Z is released`.
- Client `packages/client/utilities/Helper.ts`: add the rate type to the `.omit([...])` in `getAvailableRates`, which hides it on every platform. Same TODO.
- Version gate: `MIN_CLIENT_VERSION_FOR_<TYPE> = 'X.Y.Z'` in `packages/backend/src/libs/shared.js`, added to `MIN_CLIENT_VERSIONS` in `packages/backend/src/subscribers/notify.js` so pushes skip older clients.
- Verify social caption ≤300 chars with new rate.

Release after approval: delete only the `// TODO:` line + that rate entry. Preserve `_.omit([...])` block + `// rates to exclude...` comment placeholder as insertion point for next gated rate.

## Rate refresh cadence

The client polls `Settings.RATES_URI` from `packages/client/components/withRateUpdates.tsx`,
interval from `getPollInterval` in `packages/client/utilities/Polling.ts`.

- Cadence comes from `is_open` in the rates payload, `base_rates.is_open = !close_day`
  (`packages/backend/src/subscribers/process.js`): true on every 5 minute run, false from
  `ProcessClose` at 18:00, false through a non-working day because the business day guard returns
  early. That covers nights, weekends and holidays with no calendar on the client. The guard
  preserves the value and never repairs it: a missed close leaves the app polling fast until the
  next close.
- **`cadence` in the payload slows that polling, clamped so it can only slow, never speed up.** It
  carries the open market value, the client derives the closed one, so never send an already
  resolved value. It does not reach the widgets, the watch app or the tv app, which keep their own.
- **An answer that yields nothing renderable is a failure**, not an empty screen. `fetchRates`
  throws before the dispatch so a bad payload cannot replace working rates, the same rule the
  widgets, the watch app and the tv app apply before replacing their stored payload.
- **The effective interval is the cadence minus `SLACK`**, half the tick, flat across cadences
  (30 seconds with the current tick). It absorbs tick drift and lets a foreground entry refresh
  early. A backend sending a cadence to shed load must count on the client asking that much sooner.
- **Never derive a market date from the device.** `DateUtils.get` parses without a timezone, so a
  comparison at `'day'` follows the phone, not the market. `getTimezoneDate` in `packages/core`
  knows about Argentina for the market day. A day shown keeps the payload date (`parseZone` in the
  app, its offset on android, its digits on ios), never a zone constant.
- **The cadence gate lives inside `fetchRates`, not in the effects**, so every trigger shares it.
  Callers bypassing it with `{ force: true }`: the store clear, the retry button, the connectivity
  listener and a push, received with the app open or tapped.
- **`historical_rates` is persisted on purpose.** A type no update changed since its history was
  fetched draws its longer ranges from it with no fetch, so an offline range tap raises no alert;
  never blacklist it out of the store to keep the blob small. Cost: it rides along on every rewrite
  of the rates slice.
- **A rates update drops only the history of the types it changed**, the rest keeps drawing from
  the cache. A history download behind the rates is left out for that type and the range keeps what
  it drew. The history written before the rates and served `no-cache` prevents it, see
  `packages/backend/AGENTS.md`.
- **An empty screen belongs to the retry button.** With no rates in the store and a failed attempt
  behind it the tick does not run (not blocked): `useTickProvider` takes the same test
  `AppContainer` makes, so the interval stops exactly where the button appears. It resumes when the
  button clears the error, before its fetch answers, and the in-flight guard absorbs the tick calls
  in between. The guard inside `fetchRates` still covers the other triggers.
- **`NetInfo` covers the fast failure only**, a hung socket still takes the whole `timeout` from
  `packages/core` before the retry button appears. Do not add a retry layer on top of ky.
- **An unattended build (`Settings.UNATTENDED`) shows no update toast or haptic**, it would land
  in a capture or a test.
- **`FOREGROUND_TOAST_WINDOW` is the toast's only job.** An update landing within it of the app
  reaching foreground, before or after, belongs to that open, so `Actualizado` announces it;
  anything else arrives silently. The mount counts as an open, an app that mounts already `active`
  gets no change event. The ten seconds are a judgement of what still feels like the same open,
  derived from nothing else, so there is nothing to recompute it from.
- **The update haptic outlives the toast switch.** With `show_update_toast` off the same update
  still vibrates, the user reads it as fresh rates on screen; the watch app plays it on any newer
  `updated_at`. The app plays it through `Helper.notificationHaptic`, on android the system
  `Confirm` haptic since the raw vibrator is harsh on some phones, the vibrator below android 11.

## Notification body and social caption

`getBodyMessage` (`packages/backend/src/libs/shared.js`) is the push body; `getSocialCaption` prefixes it with the notification title and `. ` for the social caption.

- Cap 300 chars on the full caption, title included: bsky `text` graphemes, reddit `title` chars, both published through IFTTT. Reddit error misleading: `NO_TEXT: title required` when title >300.
- Format: `LABEL VALOR ↑PCT%` / `↓PCT%`. No colon, no parens, no trailing period. No-change rates (CRIPTO) drop arrow+pct.
- Separator `, ` (cleanest in iOS push vs `·` or `|`). Sort by absolute pct DESC, biggest movers first, no-change rates land last.
- Arrows ↑↓ over `+/-` for peripheral scan (SF Pro native). Before adding a rate: simulate caption with all active + new, must ≤300 with ≥10 headroom. Headroom <10 → compact (drop "de jornada", shorter labels) before merge.
