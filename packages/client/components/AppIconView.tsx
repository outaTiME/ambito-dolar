import { Image } from 'expo-image';
import { Platform, View } from 'react-native';

import Settings from '@/config/settings';

const AppIconView = () => {
  const size = Platform.OS === 'web' ? 62 : 72;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * Settings.APP_ICON_RADIUS_RATIO,
        borderCurve: 'continuous',
        overflow: 'hidden',
      }}
    >
      <Image
        style={{
          width: size,
          height: size,
        }}
        source={require('../assets/about-icon-borderless.png')}
      />
    </View>
  );
};

export default AppIconView;
