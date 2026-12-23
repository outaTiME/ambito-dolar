# apple-targets loads every pods.rb, a prebuild without APPLE_TV has no RateTV and a real block fails
if File.read(File.join(__dir__, '..', '..', 'ios', 'AmbitoDolar.xcodeproj', 'project.pbxproj')).include?('RateTV')
  # RevenueCat with no version takes the one react-native-purchases pins for the phone
  platform :tvos, '18.0'
  pod 'RevenueCat'

  # a pod keeps the minimum of its podspec, below what Xcode builds for tvOS
  # post_install belongs to the app and allows one hook, post_integrate runs after it
  post_integrate do |installer|
    installer.pods_project.targets.each do |pod_target|
      next unless pod_target.platform_name == :tvos
      pod_target.build_configurations.each do |configuration|
        configuration.build_settings['TVOS_DEPLOYMENT_TARGET'] = '18.0'
      end
    end
    installer.pods_project.save
  end
else
  abstract!
end
