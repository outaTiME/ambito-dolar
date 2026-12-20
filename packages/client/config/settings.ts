// @ts-nocheck
import Constants from 'expo-constants';
import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { Platform } from 'react-native';

const PADDING = 16;
const SMALL_PADDING = PADDING / 4;
// inner cell air inside items/rows (fixed; minimum breathing room)
const CARD_PADDING = 10;
// outer container margin around content/cards; pair sums PADDING (Apple layout standard)
const CONTENT_MARGIN = Platform.OS === 'web' ? CARD_PADDING : PADDING / 2;

// apple text styles as [fontSize, lineHeight], title is its title3, largeTitle title1, extraLargeTitle largeTitle
const TEXT_STYLES = {
  extraLargeTitle: [34, 41],
  largeTitle: [28, 34],
  title: [20, 25],
  body: [17, 22],
  callout: [16, 21],
  subhead: [15, 20],
  footnote: [13, 18],
};

// cache the Liquid Glass availability once, it is an ios 26 capability check
const IS_LIQUID_GLASS = isLiquidGlassAvailable();

const BORDER_RADIUS = IS_LIQUID_GLASS ? 16 : PADDING / 2;
// iOS app icon continuous mask ratio (Apple's squircle corner / size)
const APP_ICON_RADIUS_RATIO = 0.2237;
const BORDER_WIDTH = 1;
const MAX_FONT_SIZE_MULTIPLIER = 1.2;
const DASH_SEPARATOR = '‒';
const MAX_DAYS_FOR_REVIEW = 5;
// TODO: leave 6 days like the source website?
const MAX_NUMBER_OF_STATS = 6; // 1 week
// an update landing this close to an open, before or after, belongs to it and the toast announces it
const FOREGROUND_TOAST_WINDOW = 10 * 1000;
// the backend writes every 5 minutes, a minute is already finer than that
const RATES_REFRESH_INTERVAL = 60 * 1000;
const ANIMATION_DURATION = 250;
const INTERACTION_DELAY = 120;
const ICON_SIZE = 24;
const SOCIAL_ICON_SIZE = 17;
const {
  expoConfig: {
    name: APP_NAME,
    version: APP_VERSION,
    // empty on web
    android: { package: ANDROID_APP_ID } = {},
    extra: {
      ratesUri: RATES_URI,
      historicalRatesUri: HISTORICAL_RATES_URI,
      sentryDsn: SENTRY_DSN,
      amplitudeKey: AMPLITUDE_KEY,
      isProduction: IS_PRODUCTION,
      apiUrl: API_URL,
      unattended: UNATTENDED,
      revenueCat: {
        ios: REVENUECAT_IOS_API_KEY,
        android: REVENUECAT_ANDROID_API_KEY,
      },
    },
  },
} = Constants;
const APP_COPYRIGHT = `© ${new Date().getFullYear()} ${APP_NAME}`;
const APP_DOMAIN = 'ambito-dolar.app';
const WEBSITE_URL = `https://${APP_DOMAIN}`;
const APP_STORE_URI =
  Platform.OS === 'ios'
    ? `itms-apps://itunes.apple.com/app/id1485120819`
    : `market://details?id=${ANDROID_APP_ID}`;
const APP_REVIEW_URI = `${APP_STORE_URI}${
  Platform.OS === 'ios' ? '?action=write-review' : '&showAllReviews=true'
}`;
const CAFECITO_URL = 'https://cafecito.app/ambitodolar';
const CHART_STROKE_WIDTH = 3 - 0.5;
const FONT_FAMILY = 'FiraGO-Regular';

const Settings: any = {
  PADDING,
  SMALL_PADDING,
  CARD_PADDING,
  CONTENT_MARGIN,
  BORDER_RADIUS,
  APP_ICON_RADIUS_RATIO,
  BORDER_WIDTH,
  IS_LIQUID_GLASS,
  // partial shrink to offset the Liquid Glass scrollEdge overhead without closing the gap
  CONTENT_TOP_SHRINK_STYLE: IS_LIQUID_GLASS
    ? { marginTop: -CONTENT_MARGIN / 1.5 }
    : null,
  MAX_FONT_SIZE_MULTIPLIER,
  RATES_URI,
  HISTORICAL_RATES_URI,
  SENTRY_DSN,
  AMPLITUDE_KEY,
  IS_PRODUCTION: Platform.OS === 'web' ? IS_PRODUCTION : !__DEV__,
  API_URL,
  UNATTENDED: UNATTENDED === true,
  REVENUECAT_API_KEY: Platform.select({
    ios: REVENUECAT_IOS_API_KEY,
    android: REVENUECAT_ANDROID_API_KEY,
  }),
  DASH_SEPARATOR,
  MAX_DAYS_FOR_REVIEW,
  MAX_NUMBER_OF_STATS,
  FOREGROUND_TOAST_WINDOW,
  RATES_REFRESH_INTERVAL,
  ANIMATION_DURATION,
  INTERACTION_DELAY,
  ICON_SIZE,
  SOCIAL_ICON_SIZE,
  FONT_FAMILY,
  TEXT_STYLES,
  APP_NAME,
  APP_VERSION,
  APP_COPYRIGHT,
  APP_DOMAIN,
  WEBSITE_URL,
  APP_STORE_URI,
  APP_REVIEW_URI,
  CAFECITO_URL,
  CHART_STROKE_WIDTH,
  // https://sarunw.com/posts/dark-color-cheat-sheet/
  // https://noahgilmore.com/blog/dark-mode-uicolor-compatibility/
  getLightColor(alternative = false) {
    if (alternative !== false) {
      return '#FFFFFF';
    }
    return '#EFEFF4';
  },
  getDarkColor() {
    return '#000000';
  },
  getForegroundColor(theme) {
    if (theme === 'dark') {
      return this.getLightColor();
    }
    return this.getDarkColor();
  },
  getBackgroundColor(theme, alternative = false, modal = false) {
    if (theme === 'dark') {
      if (modal && Platform.OS === 'ios') {
        // systemGray6
        return 'rgb(28,28,30)';
      }
      return this.getDarkColor();
    }
    return this.getLightColor(alternative);
  },
  getContentColor(theme, alternative = false, modal = false) {
    if (theme === 'dark') {
      if (modal && Platform.OS === 'ios') {
        // systemGray5
        return 'rgb(44,44,46)';
      }
      // systemGray6
      return 'rgb(28,28,30)';
    }
    return this.getLightColor(!alternative);
  },
  getStrokeColor(theme, soft = false, modal = false) {
    if (soft === true) {
      if (theme === 'dark') {
        if (modal && Platform.OS === 'ios') {
          // systemGray4
          return 'rgb(58,58,60)';
        }
        // systemGray5
        return 'rgb(44,44,46)';
      }
      // systemGray5
      return 'rgb(229,229,234)';
    }
    if (theme === 'dark') {
      if (modal && Platform.OS === 'ios') {
        // systemGray3
        return 'rgb(72,72,74)';
      }
      // systemGray4
      return 'rgb(58,58,60)';
    }
    // systemGray4
    return 'rgb(209,209,214)';
  },
  // M3 pressed state layer .12 (PlatformPressable default .32 is M2)
  getRippleColor(theme) {
    return theme === 'dark' ? 'rgba(255, 255, 255, .12)' : 'rgba(0, 0, 0, .12)';
  },
  // press feedback, the underlay on ios and the ripple alone on android
  getPressFeedback(theme, modal = false) {
    return {
      underlayColor: this.getStrokeColor(theme, true, modal),
      activeUnderlayOpacity: Platform.OS === 'ios' ? 1 : 0,
      androidRipple: { color: this.getRippleColor(theme) },
      // the highlight shows at once and comes back on re-entry before release
      animationDuration: 0,
      cancelOnLeave: false,
    };
  },
  // adapt to the current appearance (dynamic colors on ios)
  getSeparatorColor(theme) {
    if (Platform.OS === 'ios') {
      if (theme === 'dark') {
        return 'rgba(84, 84, 88, 0.6)';
      }
      return 'rgba(60, 60, 67, 0.29)';
    }
    return this.getStrokeColor(theme);
  },
  // chart colors
  getBlueColor(theme) {
    if (theme === 'dark') {
      return 'rgb(10,132,255)';
    }
    return 'rgb(0,122,255)';
  },
  getGreenColor(theme) {
    if (theme === 'dark') {
      return 'rgb(48,209,88)';
    }
    return 'rgb(52,199,89)';
  },
  getRedColor(theme) {
    if (theme === 'dark') {
      return 'rgb(255,69,58)';
    }
    return 'rgb(255,59,48)';
  },
  getGrayColor() {
    return 'rgb(142,142,147)';
  },
};

export default Settings;
