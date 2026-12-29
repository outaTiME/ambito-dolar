// @ts-nocheck
import AmbitoDolar from '@ambito-dolar/core';
import { createSelector } from '@reduxjs/toolkit';
import * as Application from 'expo-application';
import * as Haptics from 'expo-haptics';
import * as MailComposer from 'expo-mail-composer';
import * as _ from 'lodash';
import hash from 'object-hash';
import React from 'react';
import { Platform, Linking } from 'react-native';
import { useSelector, shallowEqual } from 'react-redux';
import useSWR, { useSWRConfig } from 'swr';

import rates from '@/assets/rates.json';
import I18n from '@/config/I18n';
import Settings from '@/config/settings';
import useAppState from '@/hooks/useAppState';
import { getSortedRates } from '@/utilities/Customize';

// android plays the system haptic matching the ios one, silent below its api level
// the vibrator waveform expo plays for the ios calls on android is harsh on some phones
const haptic = (ios, android) =>
  Platform.OS === 'android'
    ? Haptics.performAndroidHapticsAsync(android).catch(() => {})
    : ios();

// js functions, a worklet reaches them through scheduleOnRN
export const startHaptic = () =>
  haptic(
    () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
    Haptics.AndroidHaptics.Gesture_Start,
  );
export const endHaptic = () =>
  haptic(
    () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
    Haptics.AndroidHaptics.Gesture_End,
  );

const getNotificationSettings = (notification_settings, value, type) => {
  notification_settings = AmbitoDolar.getNotificationSettings(
    notification_settings,
  );
  let setting =
    typeof value === 'boolean'
      ? {
          enabled: value,
        }
      : value;
  if (type) {
    setting = {
      [type]: setting,
    };
  }
  return _.merge(notification_settings, setting);
};

const getNotificationSettingsSelector = createSelector(
  ({ application }) => application.notification_settings,
  (notification_settings) => getNotificationSettings(notification_settings),
);

const debug = (...args) => {
  if (__DEV__) {
    console.log(...args);
  }
};

// an uncut stats array keeps its identity, the memoized card skips the update
const cutStats = (stats) =>
  stats.length > Settings.MAX_NUMBER_OF_STATS
    ? _.takeRight(stats, Settings.MAX_NUMBER_OF_STATS)
    : stats;

const getAvailableMarkets = (markets) =>
  _.chain(markets)
    // core decides which markets exist and their default order
    .pick(AmbitoDolar.getAvailableMarketTypes())
    // a new market has a single stat until its next value
    .pickBy(({ stats }) => stats?.length > 0)
    .mapValues(({ stats, ...market }) => ({
      ...market,
      stats: cutStats(stats),
    }))
    .value();

const getJson = (url, opts = {}) => {
  debug('Get json', url, opts);
  // the ky shortcut below, a native response.json() reads outside the timeout and can hang forever
  return AmbitoDolar.fetch(url, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
    ...opts,
  }).json();
};

// https://github.com/realadvisor/rifm/blob/master/pages/number-format/index.js#L39

const formatFloatingPointNumber = (value) => {
  const maxDigits = AmbitoDolar.FRACTION_DIGITS;
  if (typeof value === 'number' && !Number.isNaN(value)) {
    return AmbitoDolar.formatNumber(value, maxDigits, false);
  }
  // handles delimiter updates due to system settings or initial boot
  const { decimal: decimalSeparator } = AmbitoDolar.getDelimiters();
  const numberAccept = new RegExp(`[\\d${decimalSeparator}]+`, 'g');
  const parsed = (value.match(numberAccept) || []).join('');
  let [head, tail] = parsed.split(decimalSeparator);
  // add 0 on head when value starts with decimalSeparator
  if (parsed.indexOf(decimalSeparator) === 0) {
    head = 0;
  }
  // toLocaleString rounds and this must not, 1.239 with maxDigits 2 stays 1.23
  const scaledTail = tail != null ? tail.slice(0, maxDigits) : '';
  const number = Number.parseFloat(`${head}.${scaledTail}`);
  if (Number.isNaN(number)) {
    return '';
  }
  const formatted = AmbitoDolar.formatNumber(number, maxDigits, false);
  if (parsed.includes(decimalSeparator)) {
    const [formattedHead] = formatted.split(decimalSeparator);
    // skip a zero at the digits position for non fixed floats
    // 1.50 makes no sense where 1.5 does, and 1.0 stays so 1.05 can still be typed
    const formattedTail =
      scaledTail !== '' && scaledTail[maxDigits - 1] === '0'
        ? scaledTail.slice(0, -1)
        : scaledTail;
    return `${formattedHead}${decimalSeparator}${formattedTail}`;
  }
  return formatted;
};

// the root layouts hand the color scheme down, useTheme reads it
const ThemeContext = React.createContext<string | null | undefined>(null);

const getInvertedTheme = (theme) => (theme === 'light' ? 'dark' : 'light');

// built once per scheme, every component shares the same style objects
const getTheme = (theme) => ({
  theme,
  fonts: _.mapValues(Settings.TEXT_STYLES, ([fontSize, lineHeight]) => ({
    fontSize,
    lineHeight,
    color:
      theme === 'dark' ? Settings.getLightColor(true) : Settings.getDarkColor(),
    ...(Platform.OS === 'android' && { includeFontPadding: false }),
    fontFamily: Settings.FONT_FAMILY,
  })),
  invertedTheme: getInvertedTheme(theme),
});
const THEMES = { light: getTheme('light'), dark: getTheme('dark') };

export default {
  formatIntegerNumber(num) {
    return AmbitoDolar.formatNumber(num, 0, false);
  },
  formatTimestamp(ts) {
    return ts ? AmbitoDolar.getDate(ts).format('DD/MM/YY HH:mm') : null;
  },
  formatFloatingPointNumber,
  getChangeColor(num, theme) {
    if (num === 0) {
      return Settings.getBlueColor(theme);
    } else if (num > 0) {
      return Settings.getGreenColor(theme);
    }
    return Settings.getRedColor(theme);
  },
  delay: () =>
    new Promise((resolve) => setTimeout(resolve, Settings.ANIMATION_DURATION)),
  registerDevice: (data) =>
    getJson(Settings.API_URL + '/register-device', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  // the developer screen fails the next fetch once to show the retry button
  failNextRates: false,
  async getRates() {
    if (this.failNextRates) {
      this.failNextRates = false;
      throw new Error('Simulated rates failure');
    }
    if (Settings.RATES_URI) {
      return getJson(Settings.RATES_URI);
    }
    debug('Using local rates file');
    // delay the response to defer the navigation redraw
    return this.delay().then(() => rates);
  },
  getHistoricalRates: async () => {
    if (Settings.HISTORICAL_RATES_URI) {
      return getJson(Settings.HISTORICAL_RATES_URI);
    }
    throw new Error('No historical rates available');
  },
  getStats: (earlier) => {
    let url = Settings.API_URL + '/stats';
    if (earlier) {
      url += `?earlier=${earlier}`;
    }
    return getJson(url);
  },
  getNotificationSettings,
  getNotificationSettingsSelector,
  getAvailableRates(rates) {
    if (rates) {
      return _.chain(AmbitoDolar.getAvailableRates(rates))
        .omit([
          // rates to exclude
        ])
        .pickBy(({ stats }) => stats?.length > 1)
        .mapValues(({ stats, ...rate }) => ({
          ...rate,
          stats: cutStats(stats),
        }))
        .value();
    }
  },
  useRates(customized = false) {
    const {
      rates,
      rate_order: order,
      rate_order_direction: orderDirection,
      excluded_rates: excludedRates,
      rate_types: rateTypes,
    } = useSelector(
      ({ rates: { rates }, application }) => ({
        rates,
        // the plain list ignores the order and exclusions, a change there does not re-render it
        ...(customized === true && {
          rate_order: application.rate_order,
          rate_order_direction: application.rate_order_direction,
          excluded_rates: application.excluded_rates,
          rate_types: application.rate_types,
        }),
      }),
      shallowEqual,
    );
    return React.useMemo(() => {
      const availableRates = this.getAvailableRates(rates);
      if (customized === true) {
        return getSortedRates(
          availableRates,
          order,
          orderDirection,
          excludedRates,
          rateTypes,
        );
      }
      return availableRates;
    }, [customized, rates, order, orderDirection, excludedRates, rateTypes]);
  },
  // the tab shows once the payload carries markets core knows
  useMarketsEnabled() {
    // the boolean alone, a market tick that keeps it does not re-render
    return useSelector(
      ({ rates: { markets } }) => !_.isEmpty(getAvailableMarkets(markets)),
    );
  },
  useMarkets(customized = false) {
    const {
      markets,
      excluded_markets: excludedMarkets,
      market_types: marketTypes,
    } = useSelector(
      ({ rates: { markets }, application }) => ({
        markets,
        // same as useRates, the plain list skips the customization
        ...(customized === true && {
          excluded_markets: application.excluded_markets,
          market_types: application.market_types,
        }),
      }),
      shallowEqual,
    );
    return React.useMemo(() => {
      const availableMarkets = getAvailableMarkets(markets);
      if (customized === true) {
        // without a saved order the custom one falls back to the core order
        return getSortedRates(
          availableMarkets,
          'custom',
          undefined,
          excludedMarkets,
          marketTypes,
        );
      }
      return availableMarkets;
    }, [customized, markets, excludedMarkets, marketTypes]);
  },
  isValid: (obj) => !_.isEmpty(obj),
  usePrevious(value) {
    const ref = React.useRef();
    React.useEffect(() => {
      ref.current = value;
    });
    return ref.current;
  },
  // https://stackoverflow.com/a/51497981/460939
  getTickValues(min, max, numValues) {
    const stepValue = (max - min) / (numValues - 1);
    // one value per step below max, none when the domain is a single point
    return Array.from(
      { length: max > min ? numValues - 1 : 0 },
      (__, i) => min + i * stepValue,
    ).concat(max);
  },
  getInlineRateValue(value) {
    if (Array.isArray(value)) {
      return `${AmbitoDolar.formatRateCurrency(value[0])}–${AmbitoDolar.formatRateCurrency(value[1])}`;
    }
    return AmbitoDolar.formatRateCurrency(value);
  },
  roundToNearestEven(num) {
    return Math.round(num / 2) * 2;
  },
  getAvailableAppearances() {
    const appearances = ['system', 'light', 'dark'];
    const version = parseInt(Platform.Version, 10);
    // remove system option when unavailable
    if (Platform.OS === 'android' && version < 29) {
      appearances.shift();
    }
    return appearances;
  },
  getAppearanceString(colorScheme) {
    const availableAppearances = this.getAvailableAppearances();
    return I18n.t((colorScheme ?? availableAppearances[0]) + '_appearance');
  },
  getRateOrderString(order) {
    return I18n.t((order ?? 'default') + '_rate_order');
  },
  getInvertedTheme,
  getStackScreenOptions({ theme, fonts, modal = false }) {
    return {
      headerBackButtonDisplayMode: 'minimal' as const,
      headerShadowVisible: true,
      // forced center cross-platform (Android Material default is left)
      headerTitleAlign: 'center' as const,
      headerTitleStyle: {
        ...fonts.title,
      },
      // ios transparent + UIKit blur, android uses NavigationThemeProvider card
      ...(Platform.OS === 'ios' && {
        headerTransparent: true,
        ...(!Settings.IS_LIQUID_GLASS && {
          headerBlurEffect: modal
            ? `systemMaterial${AmbitoDolar.getCapitalized(theme)}`
            : theme,
        }),
      }),
    };
  },
  // https://paco.im/blog/shared-hook-state-with-swr
  useSharedState: (key, initial?) => {
    const { data: state, mutate: setState } = useSWR(key, {
      fallbackData: initial,
    });
    return [state, setState];
  },
  // a setter alone, reading data from useSWR subscribes the caller to every publish
  useSharedSetter: (key) => {
    const { mutate } = useSWRConfig();
    return React.useCallback((value) => mutate(key, value), [mutate, key]);
  },
  useNow() {
    const [now] = this.useSharedState('now', Date.now());
    return now;
  },
  useTickProvider(enabled) {
    const setNow = this.useSharedSetter('now');
    const isActive = useAppState('active');
    React.useEffect(() => {
      if (!isActive || !enabled) {
        return;
      }
      // seeds the swr cache, fallbackData does not and now would drift
      setNow(Date.now());
      const id = setInterval(() => {
        setNow(Date.now());
      }, Settings.RATES_REFRESH_INTERVAL);
      return () => {
        clearInterval(id);
      };
    }, [setNow, isActive, enabled]);
  },
  useTheme(forcedColorScheme?: string) {
    const context = React.useContext(ThemeContext);
    return THEMES[(forcedColorScheme ?? context) === 'dark' ? 'dark' : 'light'];
  },
  useApplicationConstants() {
    const [constantsLoaded, setConstantsLoaded] = React.useState(false);
    const setContactAvailable = this.useSharedSetter('contactAvailable');
    const setStoreAvailable = this.useSharedSetter('storeAvailable');
    const setInstallationTime = this.useSharedSetter('installationTime');
    React.useEffect(() => {
      // a rejected constant hides its own row without blocking startup
      Promise.allSettled([
        MailComposer.isAvailableAsync(),
        Linking.canOpenURL(Settings.APP_STORE_URI),
        Application.getInstallationTimeAsync(),
      ]).then((results) => {
        debug('Application constants', results);
        const [contactAvailable, storeAvailable, installationTime] =
          results.map((result) =>
            result.status === 'fulfilled' ? result.value : undefined,
          );
        setContactAvailable(contactAvailable);
        setStoreAvailable(storeAvailable);
        setInstallationTime(installationTime);
        setConstantsLoaded(true);
      });
    }, []);
    return constantsLoaded;
  },
  useIndicatorStyle() {
    const { theme } = this.useTheme();
    return theme === 'light' ? 'black' : 'white';
  },
  haptic,
  // the fresh rates and copy feedback must not get lost
  // below android 11 the vibrator plays it
  notificationHaptic: () =>
    Platform.OS === 'android'
      ? Haptics.performAndroidHapticsAsync(
          Haptics.AndroidHaptics.Confirm,
        ).catch(() => Haptics.notificationAsync())
      : Haptics.notificationAsync(),
  removeProtocol: (url) => url.replace(/^https?:\/\//, ''),
  debug,
  forceException() {
    throw new Error('Forced exception signal');
  },
  useSelectorRef(selector) {
    const select = useSelector(selector);
    const ref = React.useRef(select);
    React.useEffect(() => {
      ref.current = select;
    }, [select]);
    return ref;
  },
  getHashId(input) {
    return hash(input, { algorithm: 'md5' }).slice(0, 10);
  },
  ThemeContext,
};
