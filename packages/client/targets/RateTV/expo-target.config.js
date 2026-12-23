module.exports = (config) => ({
  type: 'tv',
  name: 'RateTV',
  displayName: config.name,
  // the same id as the phone app, tvOS joins its App Store record
  bundleIdentifier: config.ios.bundleIdentifier,
  // the Tab of SwiftUI
  deploymentTarget: '18.0',
});
