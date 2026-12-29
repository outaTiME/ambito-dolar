module.exports = {
  type: 'widget',
  name: 'RateWidgetsExtension',
  displayName: 'RateWidgets',
  bundleIdentifier: '.RateWidgets',
  deploymentTarget: '17.0',
  colors: {
    // the plugin only emits literal components in display-p3, so these are systemBlue converted to it
    // the sRGB #007AFF as is renders a visibly different tone
    $accent: { light: '#3478F6', dark: '#3B82F7' },
    $widgetBackground: '#1C1C1E',
  },
};
