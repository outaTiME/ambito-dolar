const version = '15.1.0';
const buildNumber = 253;

export default {
  name: 'Ámbito Dólar',
  slug: 'ambito-dolar',
  owner: 'outatime',
  runtimeVersion: version,
  version,
  platforms: ['android', 'ios', 'web'],
  experiments: {
    reactCompiler: true,
  },
  githubUrl:
    'https://github.com/outaTiME/ambito-dolar/tree/master/packages/client',
  userInterfaceStyle: 'automatic',
  icon: './assets/icon.png',
  scheme: 'ambito-dolar',
  web: {
    bundler: 'metro',
  },
  extra: {
    ratesUri: process.env.RATES_URI,
    historicalRatesUri: process.env.HISTORICAL_RATES_URI,
    sentryDsn: process.env.SENTRY_DSN,
    amplitudeKey: process.env.AMPLITUDE_KEY,
    isProduction: process.env.IS_PRODUCTION === 'true',
    apiUrl: process.env.API_URL,
    // the local screenshot and e2e builds, a store build never sets it
    unattended: process.env.UNATTENDED === 'true',
    revenueCat: {
      ios: process.env.REVENUECAT_IOS_API_KEY,
      android: process.env.REVENUECAT_ANDROID_API_KEY,
    },
    eas: {
      projectId: '88dc0a10-eec5-11e8-bdb0-e9d94f6dfa7d',
    },
  },
  plugins: [
    'expo-router',
    [
      '@bacons/apple-targets',
      // the apple tv app is a work in progress, only a local build with APPLE_TV makes its target
      { match: process.env.APPLE_TV === 'true' ? '*' : '!(RateTV)' },
    ],
    'expo-localization',
    './plugins/withAndroidBottomNavDimens',
    './plugins/withAndroidLaunchIntent',
    // native os translucent scrim behind the 3-button nav bar
    ['expo-navigation-bar', { enforceContrast: true }],
    [
      'expo-font',
      {
        fonts: ['./assets/fonts/FiraGO-Regular.otf'],
      },
    ],
    Boolean(process.env.SENTRY_AUTH_TOKEN) && [
      '@sentry/react-native/expo',
      {
        organization: 'ambito-dolar',
        project: 'expo',
        // r8 obfuscates release builds since SDK 58, the gradle plugin uploads the mapping
        experimental_android: { enableAndroidGradlePlugin: true },
      },
    ],
    [
      'expo-quick-actions',
      {
        iosActions: [
          {
            id: 'Conversion',
            title: 'Conversor',
            icon: 'symbol:arrow.left.arrow.right',
          },
        ],
        // the plugin has no static android actions, useQuickActionsRouter sets this one
        androidIcons: {
          conversion: {
            foregroundImage: './assets/icon.android.conversion.png',
            backgroundColor: '#F5F5F5',
          },
        },
      },
    ],
    [
      'expo-splash-screen',
      {
        backgroundColor: '#FFFFFF',
        image: './assets/splash-icon.png',
        dark: {
          backgroundColor: '#000000',
          image: './assets/splash-icon-dark.png',
        },
      },
    ],
    [
      'expo-notifications',
      {
        icon: './assets/icon.notification.png',
        color: '#00A062',
      },
    ],
    'expo-mail-composer',
  ].filter(Boolean),
  ios: {
    appleTeamId: 'F3XMLHHGWP',
    bundleIdentifier: 'im.outa.AmbitoDolar',
    buildNumber: buildNumber.toString(),
    appStoreUrl: 'https://apps.apple.com/app/id1485120819',
    config: {
      usesNonExemptEncryption: false,
    },
    supportsTablet: true,
    infoPlist: {
      CFBundleDevelopmentRegion: 'es-419',
      // https://developer.apple.com/library/archive/documentation/General/Reference/InfoPlistKeyReference/Articles/AboutInformationPropertyListFiles.html#//apple_ref/doc/uid/TP40009254-SW9
      // no orientation field, the ipad takes all four and the iphone stays portrait here
      'UISupportedInterfaceOrientations~iphone': [
        'UIInterfaceOrientationPortrait',
      ],
      LSApplicationQueriesSchemes: [
        'twitter',
        'x',
        'tg',
        'instagram',
        'fb',
        'reddit',
        'github',
        'ivory',
        'mastodon',
        'bluesky',
        'barcelona',
        // required for app store review
        'itms-apps',
      ],
      UIViewControllerBasedStatusBarAppearance: true,
      // optimizes ProMotion refresh rates
      CADisableMinimumFrameDurationOnPhone: true,
    },
    privacyManifests: {
      // https://docs.sentry.io/platforms/react-native/data-management/apple-privacy-manifest/#create-privacy-manifest-in-expo
      NSPrivacyCollectedDataTypes: [
        {
          NSPrivacyCollectedDataType: 'NSPrivacyCollectedDataTypeCrashData',
          NSPrivacyCollectedDataTypeLinked: false,
          NSPrivacyCollectedDataTypeTracking: false,
          NSPrivacyCollectedDataTypePurposes: [
            'NSPrivacyCollectedDataTypePurposeAppFunctionality',
          ],
        },
        {
          NSPrivacyCollectedDataType:
            'NSPrivacyCollectedDataTypePerformanceData',
          NSPrivacyCollectedDataTypeLinked: false,
          NSPrivacyCollectedDataTypeTracking: false,
          NSPrivacyCollectedDataTypePurposes: [
            'NSPrivacyCollectedDataTypePurposeAppFunctionality',
          ],
        },
        {
          NSPrivacyCollectedDataType:
            'NSPrivacyCollectedDataTypeOtherDiagnosticData',
          NSPrivacyCollectedDataTypeLinked: false,
          NSPrivacyCollectedDataTypeTracking: false,
          NSPrivacyCollectedDataTypePurposes: [
            'NSPrivacyCollectedDataTypePurposeAppFunctionality',
          ],
        },
      ],
      // https://github.com/bluesky-social/social-app/blob/main/app.config.js#L103
      NSPrivacyAccessedAPITypes: [
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp',
          NSPrivacyAccessedAPITypeReasons: ['C617.1', '3B52.1', '0A2A.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryDiskSpace',
          NSPrivacyAccessedAPITypeReasons: ['E174.1', '85F4.1'],
        },
        {
          NSPrivacyAccessedAPIType:
            'NSPrivacyAccessedAPICategorySystemBootTime',
          NSPrivacyAccessedAPITypeReasons: ['35F9.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults',
          NSPrivacyAccessedAPITypeReasons: ['CA92.1', '1C8F.1'],
        },
      ],
    },
    associatedDomains: ['applinks:www.ambito-dolar.app'],
  },
  android: {
    package: 'im.outa.AmbitoDolar',
    versionCode: buildNumber,
    icon: './assets/icon.android.png',
    adaptiveIcon: {
      foregroundImage: './assets/icon.android.adaptive.foreground.png',
      monochromeImage: './assets/icon.android.adaptive.foreground.png',
      backgroundImage: './assets/icon.android.adaptive.background.png',
    },
    playStoreUrl:
      'https://play.google.com/store/apps/details?id=im.outa.AmbitoDolar',
    permissions: [],
    ...(process.env.GOOGLE_SERVICES_FILE && {
      googleServicesFile: process.env.GOOGLE_SERVICES_FILE,
    }),
    // blocks the cloud backup, a device to device transfer can still carry the ids
    allowBackup: false,
  },
};
