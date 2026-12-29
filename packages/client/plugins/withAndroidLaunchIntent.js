const { withMainActivity } = require('expo/config-plugins');

// android restores a killed app with the intent that first opened it, then hands over the new one
// before JS starts, so a widget or quick action opened the previous screen
// recents starts a finished app with its first intent too
const ON_CREATE = '    super.onCreate(null)\n  }\n';
const PATCHED = `    if (savedInstanceState != null || intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY != 0) {
      intent = Intent(Intent.ACTION_MAIN)
    }
${ON_CREATE}
  override fun onNewIntent(intent: Intent) {
    setIntent(intent)
    super.onNewIntent(intent)
  }
`;

module.exports = function withAndroidLaunchIntent(appConfig) {
  return withMainActivity(appConfig, (config) => {
    const { contents } = config.modResults;
    if (!contents.includes(ON_CREATE)) {
      throw new Error('withAndroidLaunchIntent found no onCreate to patch');
    }
    config.modResults.contents = contents
      .replace(
        'import android.os.Bundle\n',
        'import android.content.Intent\n$&',
      )
      .replace(ON_CREATE, PATCHED);
    return config;
  });
};
