import * as Haptics from 'expo-haptics';
import React from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLUMN_STYLE } from '@/components/ContentView';
import Toast from '@/components/Toast';
import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

// ios UITabBar 49pt, android 64dp M3 Expressive (forced via
// plugins/withAndroidBottomNavDimens, base M3 is 80dp)
const TAB_BAR_HEIGHT = Platform.OS === 'android' ? 64 : 49;

export default function ToastOverlay() {
  const insets = useSafeAreaInsets();
  const [toast] = Helper.useSharedState('activityToast');
  // seeded with the cached toast so a remount does not show it again
  const [hidden, setHidden] = React.useState(toast);
  const isVisible = !!toast && toast !== hidden;
  // a newer toast replaces the one on screen and restarts its time
  React.useEffect(() => {
    if (!isVisible) {
      return;
    }
    toast.feedback && Settings.HAPTICS_ENABLED && Haptics.notificationAsync();
    const id = setTimeout(() => setHidden(toast), 2 * 1000);
    return () => clearTimeout(id);
  }, [isVisible, toast]);
  // the focused tab screen inset, published by withContainer
  const [screenInset] = Helper.useSharedState('toastInset');
  const bottom =
    Platform.OS === 'ios'
      ? (screenInset?.bottom ?? insets.bottom)
      : insets.bottom + TAB_BAR_HEIGHT;
  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom,
        // over the content column of the focused screen
        paddingLeft: screenInset?.left ?? insets.left,
        paddingRight: screenInset?.right ?? insets.right,
        pointerEvents: 'none',
      }}
    >
      <View style={COLUMN_STYLE}>
        <Toast
          isVisible={isVisible}
          text={toast?.message}
          hiddenOffset={TAB_BAR_HEIGHT}
        />
      </View>
    </View>
  );
}
