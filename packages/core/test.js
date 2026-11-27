/* eslint-disable no-sparse-arrays */
import test from 'ava';
import moment from 'moment-timezone/moment-timezone.js';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { MockAgent, setGlobalDispatcher } from 'undici';

import AmbitoDolar from './index.js';

const { zones } = createRequire(import.meta.url)(
  'moment-timezone/data/packed/latest.json',
);
const getZone = (name) => zones.find((zone) => zone.startsWith(`${name}|`));

test('Timezone data matches the installed moment-timezone', (t) => {
  // a tzdata bump that changes argentina fails here, copy the new entry to index.js
  t.true(
    fs
      .readFileSync(new URL('./index.js', import.meta.url), 'utf8')
      .includes(getZone('America/Argentina/Buenos_Aires')),
  );
});

const mockAgent = new MockAgent();
mockAgent.disableNetConnect();
setGlobalDispatcher(mockAgent);

const mockPool = mockAgent.get('https://httpbin.org');

mockPool
  .intercept({
    path: '/delay/2',
    method: 'GET',
  })
  .reply(200)
  .delay(2 * 1000);

mockPool
  .intercept({
    path: '/status/500',
    method: 'GET',
  })
  .reply(500);

mockPool
  .intercept({
    path: '/error/ECONNRESET',
    method: 'GET',
  })
  .replyWithError({
    code: 'ECONNRESET',
    message: 'Connection was reset',
  });

test.after.always((t) => {
  t.notThrows(() => mockAgent.assertNoPendingInterceptors());
  return mockAgent.close();
});

test('Dates should use the default timezone', (t) => {
  const date_tz = AmbitoDolar.getTimezoneDate();
  const utc_offset = date_tz.utcOffset();
  t.is(
    date_tz.format(),
    // use valueOf to avoid timezone and use local
    AmbitoDolar.getDate(date_tz.valueOf()).utcOffset(utc_offset).format(),
  );
  t.is(
    AmbitoDolar.getTimezoneDate('2021-03-08T12:00:00-03:00').format(),
    '2021-03-08T12:00:00-03:00',
  );
  t.is(
    AmbitoDolar.getTimezoneDate(
      '2021-03-08T12:00:00-03:00',
      undefined,
      true,
    ).format(),
    '2021-03-08T00:00:00-03:00',
  );
  const moment_from = AmbitoDolar.getTimezoneDate(
    '2020-10-23T16:15:08-03:00',
  ).subtract(1, 'year');
  const moment_to = AmbitoDolar.getTimezoneDate('2020-10-15T16:25:06-03:00');
  const timestamp = '2019-10-23T00:00:00-03:00';
  const moment_timestamp = AmbitoDolar.getTimezoneDate(timestamp);
  t.true(
    moment_timestamp.isBetween(
      moment_from,
      moment_to,
      'day',
      // moment_to exclusion
      '[)',
    ),
  );
  t.is(
    AmbitoDolar.getTimezoneDate('2022-05-13T18:00:39-03:00').unix(),
    1652475639,
  );
  t.is(
    AmbitoDolar.getTimezoneDate(1652475639 * 1000).format(),
    '2022-05-13T18:00:39-03:00',
  );
});

test('Number should be formatted as a percentage', (t) => {
  t.is(AmbitoDolar.formatRateChange(10), '+10,00%');
  t.is(AmbitoDolar.formatRateChange(-10), '-10,00%');
  t.is(AmbitoDolar.formatRateChange(0), '0,00%');
  t.is(AmbitoDolar.formatRateChange(''), null);
  t.is(AmbitoDolar.getRateChange(1), '+1,00%');
  t.is(AmbitoDolar.getRateChange(1, true), '+1,00% ↑');
  t.is(AmbitoDolar.getRateChange([, 208.89, 0.14, 208.58]), '+0,31 (+0,14%)');
  t.is(AmbitoDolar.getRateChange([, 208.58, -0.14, 208.89]), '-0,31 (-0,14%)');
  // a float residue rounds back before truncating, a real fraction still truncates
  t.is(AmbitoDolar.getNumber(10 * 1000.42), 10004.2);
  t.is(AmbitoDolar.getNumber((1005 / 1000 - 1) * 100), 0.5);
  t.is(AmbitoDolar.getNumber(0.436), 0.43);
  t.is(AmbitoDolar.formatRateCurrency(3 * 1000.42), '3.001,26');
  t.is(AmbitoDolar.getRateChange([, [201, 205], 0, 205]), '0,00 (0,00%)');
  // under half a cent shows no sign
  t.is(AmbitoDolar.getRateChange([, 100.004, 0, 100]), '0,00 (0,00%)');
  t.is(AmbitoDolar.getRateChange([, 99.996, 0, 100]), '0,00 (0,00%)');
  // compact
  t.is(AmbitoDolar.formatRateChange(1.5, true, true), '+1,5%');
  t.is(AmbitoDolar.formatRateChange(0, true, true), '');
  t.is(AmbitoDolar.formatRateChange('', true, true), null);
});

test('Number should be formatted as currency', (t) => {
  t.is(AmbitoDolar.formatRateCurrency(1000.5), '1.000,50');
  t.is(AmbitoDolar.formatRateCurrency(-1.0094462868053427), '-1,00');
  t.is(AmbitoDolar.formatRateCurrency(0), '0,00');
  t.is(AmbitoDolar.formatRateCurrency(''), null);
  t.is(AmbitoDolar.formatCurrency(0), '$0,00');
  t.is(AmbitoDolar.formatCurrency(''), null);
  // compact
  t.is(AmbitoDolar.formatRateCurrency(1000.5, true), '1.000,5');
  t.is(AmbitoDolar.formatRateCurrency(1000, true), '1.000');
});

test('Number should be truncated without rounding', (t) => {
  t.is(AmbitoDolar.getNumber(1.0094462868053427), 1);
  t.is(AmbitoDolar.getNumber(-0.39812243262198876), -0.39);
  t.is(AmbitoDolar.getNumber(0.43640854206165614), 0.43);
});

test('Should return a number from a string', (t) => {
  t.is(AmbitoDolar.getNumber('1,00'), 1);
  t.is(AmbitoDolar.getNumber('0,04'), 0.04);
  t.is(AmbitoDolar.getNumber(), 0);
  t.is(AmbitoDolar.getNumber(''), null);
  t.is(AmbitoDolar.getNumber(' '), null);
  t.is(AmbitoDolar.getNumber('a'), null);
});

test('Rate should be of the current day', (t) => {
  const today = AmbitoDolar.getTimezoneDate();
  t.true(AmbitoDolar.isRateFromToday([today]));
  const yesterday = AmbitoDolar.getTimezoneDate().subtract(1, 'day');
  t.false(AmbitoDolar.isRateFromToday([yesterday]));
});

test('Stats in range should use market days', (t) => {
  const year = (to) => to.clone().startOf('year');
  const stats = [
    ['2025-12-31T00:00:00-03:00', 1],
    ['2026-01-01T00:00:00-03:00', 2],
    ['2026-08-31T00:00:00-03:00', 3],
  ];
  // a phone west of buenos aires reads the first of january as december
  moment.tz.add(getZone('America/Los_Angeles'));
  moment.tz.setDefault('America/Los_Angeles');
  try {
    t.is(moment(stats[1][0]).format('YYYY-MM-DD'), '2025-12-31');
    t.deepEqual(
      AmbitoDolar.getStatsInRange(stats, year).map((stat) => stat[1]),
      [2, 3],
    );
  } finally {
    moment.tz.setDefault();
  }
  t.deepEqual(AmbitoDolar.getStatsInRange([], year), []);
  t.deepEqual(AmbitoDolar.getStatsInRange([stats[2]], year), [stats[2]]);
  t.deepEqual(
    AmbitoDolar.getStatsInRange(stats, (to, first) => first),
    stats,
  );
});

test('Notification rates should honor the legacy ccl key', (t) => {
  const enabled = (rates, type) =>
    AmbitoDolar.isNotificationRateEnabled({ rates }, type);
  t.true(enabled({ ccl: true }, 'ccl'));
  // a client older than the wholesale rate saved ccl as cl
  t.false(enabled({ ccl: true, cl: false }, 'ccl'));
  t.false(enabled({ ccl: false }, 'ccl'));
  t.true(enabled({ oficial: true }, 'oficial'));
  t.false(enabled({}, 'oficial'));
});

test('Rates should be from today when any of them is', (t) => {
  const today = AmbitoDolar.getTimezoneDate();
  const yesterday = AmbitoDolar.getTimezoneDate().subtract(1, 'day');
  t.false(AmbitoDolar.hasRatesFromToday({ oficial: [yesterday] }));
  // any and not every, one late rate must not silence the others
  t.true(
    AmbitoDolar.hasRatesFromToday({ oficial: [yesterday], informal: [today] }),
  );
});

test('Rate and market ids should never collide', (t) => {
  // both share the flat keys of /fetch, a repeated id hides one of them
  const markets = AmbitoDolar.getAvailableMarketTypes();
  t.deepEqual(
    AmbitoDolar.getAvailableRateTypes().filter((type) =>
      markets.includes(type),
    ),
    [],
  );
});

test('Available rates should drop what is not released yet', (t) => {
  // a gated rate keeps its constant, it is only commented out of the available list
  t.false(AmbitoDolar.getAvailableRates({ [AmbitoDolar.QATAR_TYPE]: 1 }));
  t.truthy(AmbitoDolar.getAvailableRates({ [AmbitoDolar.OFFICIAL_TYPE]: 1 }));
  // the first web render asks with no payload yet
  t.false(AmbitoDolar.getAvailableRates(undefined));
});

test('Notification settings should keep the types independent', (t) => {
  const settings = AmbitoDolar.getNotificationSettings({
    open: { rates: { oficial: false } },
  });
  t.false(settings.open.rates.oficial);
  t.true(settings.close.rates.oficial);
  t.true(settings.close.enabled);
});

test('Notification settings should survive a rate added or retired', (t) => {
  // persisted by an older release, before mep existed and while qatar was still served
  const settings = AmbitoDolar.getNotificationSettings({
    close: { rates: { oficial: false, qatar: true } },
  });
  // a rate the persisted state does not name starts enabled
  t.true(AmbitoDolar.isNotificationRateEnabled(settings.close, 'mep'));
  // what was turned off stays off
  t.false(AmbitoDolar.isNotificationRateEnabled(settings.close, 'oficial'));
  // a retired key is kept
  t.true(settings.close.rates.qatar);
});

test('Fetch should timeout with error', (t) =>
  t.throwsAsync(
    AmbitoDolar.fetch('https://httpbin.org/delay/2', {
      timeout: 1 * 1000,
    }),
    { name: 'TimeoutError' },
  ));

test('Fetch should retry after a network error', (t) => {
  const max_retries = 1;
  let retries = 0;
  return Promise.allSettled(
    [
      'https://httpbin.org/status/500',
      'https://httpbin.org/error/ECONNRESET',
    ].map((url) =>
      AmbitoDolar.fetch(url, {
        retry: max_retries,
        hooks: {
          beforeRetry: [
            () => {
              retries++;
            },
          ],
        },
      }),
    ),
  ).then((results) => {
    t.is(retries, max_retries * results.length);
  });
});
