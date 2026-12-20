import React from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLUMN_STYLE } from '@/components/ContentView';
import Toast from '@/components/Toast';
import Helper from '@/utilities/Helper';

// ios UITabBar 49pt, android 64dp M3 Expressive (forced via
// plugins/withAndroidBottomNavDimens, base M3 is 80dp)
const TAB_BAR_HEIGHT = Platform.OS === 'android' ? 64 : 49;

export default function ToastOverlay() {
  const insets = useSafeAreaInsets();
  // shown once and cleared when its time ends, a toast published before the tabs mount still shows
  const [message, setMessage] = Helper.useSharedState('activityToast');
  // the text stays while the toast animates out, a first render hidden lets it slide in
  const [text, setText] = React.useState();
  React.useEffect(() => {
    if (!message) {
      return;
    }
    setText(message);
    const id = setTimeout(() => setMessage(null), 2 * 1000);
    return () => clearTimeout(id);
  }, [message, setMessage]);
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
          isVisible={!!message && message === text}
          text={text}
          hiddenOffset={TAB_BAR_HEIGHT}
        />
      </View>
    </View>
  );
}
