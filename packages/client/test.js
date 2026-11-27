import AmbitoDolar from '@ambito-dolar/core';
import test from 'ava';
import { readFileSync } from 'node:fs';

import { getSortedRates } from './utilities/Customize.ts';
import {
  computeLifetime,
  formatProductPrice,
  getCooldownDays,
  getDonationCooldown,
  getDonationReAsk,
  getReAskMs,
} from './utilities/Donation.ts';
import {
  closeOnPrevious,
  dropBehind,
  dropChanged,
} from './utilities/History.ts';
import { getPollInterval } from './utilities/Polling.ts';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

test('Polling should only slow down from the payload cadence', (t) => {
  t.is(getPollInterval(undefined, true, MINUTE), MINUTE);
  // a remote cadence under the minimum never speeds the app up
  t.is(getPollInterval(10 * 1000, true, MINUTE), MINUTE);
  t.is(getPollInterval(5 * MINUTE, true, MINUTE), 5 * MINUTE);
  t.is(getPollInterval(NaN, true, MINUTE), MINUTE);
  t.is(getPollInterval('5', true, MINUTE), MINUTE);
  t.is(getPollInterval(undefined, false, MINUTE), 5 * MINUTE);
  // an unknown market state polls as open
  t.is(getPollInterval(undefined, null, MINUTE), MINUTE);
  // capped at one hour whatever the payload asks
  t.is(getPollInterval(30 * MINUTE, false, MINUTE), 60 * MINUTE);
  t.is(getPollInterval(2 * 60 * MINUTE, true, MINUTE), 60 * MINUTE);
});

const historyStat = (day, value) => [
  `2026-11-${String(day).padStart(2, '0')}T12:00:00-03:00`,
  value,
  0,
];

test('History should drop only the types a rates update changed', (t) => {
  const official = { stats: [historyStat(20, 1)] };
  const informal = { stats: [historyStat(20, 2)] };
  const merval = { stats: [historyStat(20, 3)] };
  const historical = { official: [], informal: [], merval: [] };
  const rates = { official, informal };
  const markets = { merval };
  const next = (entries) => Object.keys(dropChanged(historical, entries));
  t.deepEqual(
    next([
      [rates, { official: { stats: [historyStat(20, 9)] }, informal }],
      [markets, markets],
    ]),
    ['informal', 'merval'],
  );
  // rates and markets share the flat keys of the history
  t.deepEqual(
    next([
      [rates, rates],
      [markets, { merval: { stats: [historyStat(20, 8)] } }],
    ]),
    ['official', 'informal'],
  );
  // a new or removed type leaves the cached ones alone
  t.deepEqual(
    next([
      [rates, { official, informal, euro: { stats: [historyStat(20, 5)] } }],
      [markets, null],
    ]),
    ['official', 'informal', 'merval'],
  );
  t.is(dropChanged(null, [[rates, { official: { stats: [] } }]]), null);
  t.is(dropChanged(historical, [[null, null]]).official, historical.official);
});

test('History should leave out a type behind its rate', (t) => {
  const rates = {
    official: { stats: [historyStat(19, 1), [...historyStat(20, 2), 9, 9]] },
  };
  const markets = { merval: { stats: [historyStat(20, 3)] } };
  const keys = (historical) =>
    Object.keys(dropBehind(historical, rates, markets));
  t.deepEqual(
    keys({ official: [historyStat(20, 2)], merval: [historyStat(20, 3)] }),
    ['official', 'merval'],
  );
  t.deepEqual(
    keys({ official: [historyStat(19, 1)], merval: [historyStat(19, 3)] }),
    [],
  );
  // ahead of the rate it waits for the next update, which drops it
  t.deepEqual(keys({ official: [historyStat(21, 3)] }), ['official']);
  // an empty or unknown series is no reason to fetch again
  t.deepEqual(keys({ official: [], unknown: [historyStat(1, 1)] }), [
    'official',
    'unknown',
  ]);
  t.deepEqual(keys({ official: [historyStat(1, 1)] }), []);
  // a correction keeps its date, the same day is not behind
  t.deepEqual(keys({ official: [historyStat(20, 1)] }), ['official']);
  // a rate wins a collision with a market, as in the backend
  t.deepEqual(
    Object.keys(
      dropBehind(
        { shared: [historyStat(19, 1)] },
        { shared: { stats: [historyStat(20, 1)] } },
        { shared: { stats: [historyStat(19, 1)] } },
      ),
    ),
    [],
  );
  t.deepEqual(
    Object.keys(dropBehind({ official: [historyStat(1, 1)] }, null, null)),
    ['official'],
  );
});

test('Donation cooldown should wait more usage days after each dismiss', (t) => {
  t.deepEqual(
    [0, 1, 2, 3, 4, 9].map(getCooldownDays),
    [15, 30, 45, 60, 75, 75],
  );
  t.deepEqual(getDonationCooldown(14, null, 0), {
    cooldownDays: 15,
    elapsedDays: 14,
    due: false,
  });
  t.true(getDonationCooldown(15, undefined, 0).due);
  // counted from the usage day of the last dismiss
  t.false(getDonationCooldown(40, 20, 1).due);
  t.true(getDonationCooldown(50, 20, 1).due);
});

test('Donation re-ask should follow the score and the server time', (t) => {
  const scores = { small: 1, large: 3 };
  const info = (purchaseDate, productIdentifier, requestDate) => ({
    requestDate,
    nonSubscriptionTransactions: [{ purchaseDate, productIdentifier }],
  });
  t.true(getDonationReAsk({ nonSubscriptionTransactions: [] }, scores).due);
  t.true(getDonationReAsk(null, scores).due);
  t.is(getReAskMs(1), 90 * DAY);
  t.is(getReAskMs(2), 180 * DAY);
  t.is(getReAskMs(3), 180 * DAY);
  t.is(getReAskMs(4), 360 * DAY);
  const bought = '2026-01-01T00:00:00Z';
  const at = (days) => new Date(Date.parse(bought) + days * DAY).toISOString();
  t.false(getDonationReAsk(info(bought, 'small', at(89)), scores).due);
  t.true(getDonationReAsk(info(bought, 'small', at(90)), scores).due);
  // a bigger tier waits longer
  t.false(getDonationReAsk(info(bought, 'large', at(90)), scores).due);
  t.true(getDonationReAsk(info(bought, 'large', at(180)), scores).due);
  // the device clock only when the snapshot has no server time
  const ago = (days) => new Date(Date.now() - days * DAY).toISOString();
  t.false(getDonationReAsk(info(ago(89), 'small'), scores).due);
  t.true(getDonationReAsk(info(ago(91), 'small'), scores).due);
});

test('History should close every point on the previous one', (t) => {
  const stats = [
    ['2026-01-01T00:00:00-03:00', 100, 1, 99],
    ['2026-01-02T00:00:00-03:00', 102, 2, 101],
  ];
  t.deepEqual(closeOnPrevious(stats), [
    stats[0],
    ['2026-01-02T00:00:00-03:00', 102, 2, 100],
  ]);
});

test('Donation lifetime should sum the offering score of every purchase', (t) => {
  const scores = { small: 1, large: 3 };
  const tx = (productIdentifier, purchaseDate) => ({
    productIdentifier,
    purchaseDate,
  });
  t.is(computeLifetime([tx('small'), tx('large'), tx('small')], scores), 5);
  // a tier removed from the offering counts as the lowest
  t.is(computeLifetime([tx('small'), tx('retired')], scores), 2);
  // two small donations reach the next step and wait from the last one
  const info = {
    requestDate: '2026-04-15T00:00:00Z',
    nonSubscriptionTransactions: [
      tx('small', '2025-06-01T00:00:00Z'),
      tx('small', '2026-01-01T00:00:00Z'),
    ],
  };
  t.false(getDonationReAsk(info, scores).due);
  t.is(getDonationReAsk(info, scores).reAskMs, 180 * DAY);
});

// the payload a release serves next to what an older one persisted
const stat = (value, change = 0, timestamp = '2026-10-07T15:00:00-03:00') => ({
  stats: [[timestamp, value, change]],
});
const shown = (rates, excluded, order, types, direction) =>
  Object.keys(
    getSortedRates(
      AmbitoDolar.getAvailableRates(rates),
      order,
      direction,
      excluded,
      types,
    ),
  );

test('Customize should show what the payload carries minus the excluded', (t) => {
  const rates = { oficial: stat(1), informal: stat(2), mep: stat(3) };
  t.deepEqual(shown(rates, null), ['oficial', 'informal', 'mep']);
  t.deepEqual(shown(rates, ['informal']), ['oficial', 'mep']);
  // every type excluded, also when the only rate left on was retired, leaves nothing and the
  // screen shows its empty view with Seleccionar
  t.deepEqual(shown(rates, ['oficial', 'informal', 'mep']), []);
});

test('Customize should ignore a persisted type the payload no longer carries', (t) => {
  const rates = { oficial: stat(1), informal: stat(2) };
  // excluded and ordered by an older release, retired or missing from this payload
  t.deepEqual(shown(rates, ['qatar', 'mep']), ['oficial', 'informal']);
  t.deepEqual(shown(rates, null, 'custom', ['qatar', 'informal', 'oficial']), [
    'informal',
    'oficial',
  ]);
});

test('Customize should show a new type that no persisted state names', (t) => {
  const rates = { oficial: stat(1), informal: stat(2), mep: stat(3) };
  // last in a custom order saved before it existed
  t.deepEqual(shown(rates, null, 'custom', ['informal', 'oficial']), [
    'informal',
    'oficial',
    'mep',
  ]);
});

test('Customize should order by the persisted criterion and direction', (t) => {
  const rates = {
    oficial: stat([1490, 1540], -0.5, '2026-10-07T16:15:00-03:00'),
    informal: stat([1535, 1555], 0.97, '2026-10-07T11:50:00-03:00'),
    mep: stat(1539, -0.13, '2026-10-07T17:05:00-03:00'),
  };
  // an older stat first, every criterion reads the last one
  rates.mep.stats.unshift(['2026-10-06T17:05:00-03:00', 1600, 2]);
  const sorted = (order, direction, types) =>
    shown(rates, null, order, types, direction);
  // the core order, the default and its reverse
  t.deepEqual(sorted(), ['oficial', 'informal', 'mep']);
  t.deepEqual(sorted('default', 'desc'), ['mep', 'informal', 'oficial']);
  // by title, Blue sorts before MEP and Oficial
  t.deepEqual(sorted('name'), ['informal', 'mep', 'oficial']);
  // by the higher end of a pair, 1540 for oficial against 1539 for mep
  t.deepEqual(sorted('price'), ['mep', 'oficial', 'informal']);
  t.deepEqual(sorted('price', 'desc'), ['informal', 'oficial', 'mep']);
  t.deepEqual(sorted('change'), ['oficial', 'mep', 'informal']);
  t.deepEqual(sorted('update', 'desc'), ['mep', 'oficial', 'informal']);
  t.deepEqual(sorted('custom', 'asc', ['mep', 'oficial', 'informal']), [
    'mep',
    'oficial',
    'informal',
  ]);
  // without a saved custom order it keeps the core one
  t.deepEqual(sorted('custom'), ['oficial', 'informal', 'mep']);
});

test('Widget catalogs should match core on both platforms and fit the rows', (t) => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
  // the commented out rates of Helper.swift are gated ones, never shown
  const swift = [
    ...read('targets/_shared/Helper.swift').matchAll(
      /^\s*RateType\(identifier: "(\w+)", display: "([^"]+)"(?:, short: "([^"]+)")?\)/gm,
    ),
  ].map(([, id, display, short]) => [id, display, short ?? null]);
  const kotlin = read(
    'modules/widgets/android/src/main/java/im/outa/ambitodolar/widgets/Format.kt',
  );
  const shorts = Object.fromEntries(
    [
      ...kotlin
        .match(/val SHORT = mapOf\((.*)\)/)[1]
        .matchAll(/"(\w+)" to "([^"]+)"/g),
    ].map(([, id, short]) => [id, short]),
  );
  // the catalog pairs are the only lines that start with a quoted id, SHORT sits on one line
  const android = [...kotlin.matchAll(/^\s*"(\w+)" to "([^"]+)"/gm)].map(
    ([, id, display]) => [id, display, shorts[id] ?? null],
  );
  t.deepEqual(android, swift);
  // core owns the ids, the order and the titles of both catalogs
  t.deepEqual(
    swift.map(([id, display]) => [id, display]),
    [
      ...AmbitoDolar.getAvailableRateTypes().map((id) => [
        id,
        AmbitoDolar.getRateTitle(id),
      ]),
      ...AmbitoDolar.getAvailableMarketTypes().map((id) => [
        id,
        AmbitoDolar.getMarketTitle(id),
      ]),
    ],
  );
  // as long as riesgo pais, measured to fit the widget list row, the watch row and the circular
  t.deepEqual(
    swift.filter(([, display, short]) => (short ?? display).length > 11),
    [],
  );
});

test('Donation price should use the app notation or the store string', (t) => {
  // a float32 from the store bridge sits a hair below the price
  t.is(
    formatProductPrice({ price: Math.fround(4.99), currencyCode: 'USD' }),
    'US$4,99',
  );
  t.is(
    formatProductPrice({ price: Math.fround(14935.05), currencyCode: 'ARS' }),
    '$14.935,05',
  );
  t.is(formatProductPrice({ price: 4.99, currencyCode: 'EUR' }), '€4,99');
  t.is(formatProductPrice({ price: 4.99, currencyCode: 'BRL' }), 'R$4,99');
  t.is(
    formatProductPrice({
      price: 99,
      currencyCode: 'MXN',
      priceString: 'MX$99.00',
    }),
    'MX$99.00',
  );
});
