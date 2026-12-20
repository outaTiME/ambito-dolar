import { useFocusEffect, useNavigation } from 'expo-router';
import React from 'react';
import { View, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

// ios tab screens hold the tab bar in their bottom inset only while it runs along the bottom
// a leaf, a new inset must not re-render the screen
const ToastInsetPublisher = () => {
  const { bottom, left, right } = useSafeAreaInsets();
  const setToastInset = Helper.useSharedSetter('toastInset');
  useFocusEffect(
    React.useCallback(() => {
      setToastInset({ bottom, left, right });
    }, [bottom, left, right, setToastInset]),
  );
  return null;
};

// true on a screen of the modals layout
export const ModalContext = React.createContext(false);

const withContainer = (Component: any) => {
  // named so the compiler takes it as a component
  const WithContainer = (props: any) => {
    const navigation = useNavigation();
    const { theme } = Helper.useTheme();
    // the navigator id is the layout path, set from the first render
    const isModal = navigation?.getId() === '/(modals)';
    const hasBottomTab = navigation?.getParent()?.getId() === '/(tabs)';
    const isRoot = !(isModal || hasBottomTab) && Platform.OS !== 'web';
    const backgroundColor = Settings.getBackgroundColor(theme, isRoot, isModal);
    return (
      <View
        collapsable={false}
        style={{ flex: 1, justifyContent: 'center', backgroundColor }}
      >
        {/* the toast lives in the tabs layout, anything presented over it covers it */}
        {hasBottomTab && <ToastInsetPublisher />}
        <ModalContext.Provider value={isModal}>
          <Component {...{ backgroundColor, ...props }} />
        </ModalContext.Provider>
      </View>
    );
  };
  return WithContainer;
};

export default withContainer;
