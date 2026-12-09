import { useFonts } from 'expo-font';
import { Slot } from 'expo-router';
import React from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import Helper from '@/utilities/Helper';
import Sentry from '@/utilities/Sentry';

const start_time = Date.now();

const ThemedLayoutWeb = () => {
  const colorScheme = useColorScheme();
  return (
    <Helper.ThemeContext value={colorScheme}>
      <Slot />
    </Helper.ThemeContext>
  );
};

const RootLayoutWeb = () => {
  const [fontsLoaded] = useFonts({
    'FiraGO-Regular': require('../assets/fonts/FiraGO-Regular.otf'),
  });
  // onLayout also fires on every resize, the load is logged once
  const loggedRef = React.useRef(false);
  const onLayoutRootView = React.useCallback(() => {
    if (fontsLoaded && !loggedRef.current) {
      loggedRef.current = true;
      Helper.debug(
        '👌 Web application loading is completed',
        Date.now() - start_time,
      );
    }
  }, [fontsLoaded]);
  if (!fontsLoaded) {
    return null;
  }
  return (
    <GestureHandlerRootView onLayout={onLayoutRootView}>
      <ThemedLayoutWeb />
    </GestureHandlerRootView>
  );
};

export default Sentry.wrap(RootLayoutWeb);
