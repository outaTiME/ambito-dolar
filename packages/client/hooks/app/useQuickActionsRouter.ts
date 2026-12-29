import { setItems } from 'expo-quick-actions';
import { useQuickAction } from 'expo-quick-actions/hooks';
import React from 'react';
import { Platform } from 'react-native';

import I18n from '@/config/I18n';
import Amplitude from '@/utilities/Amplitude';
import Helper from '@/utilities/Helper';
import {
  goToConversionWithFocus,
  goToRatesWithPopToTop,
} from '@/utilities/Navigation';

export default function useQuickActionsRouter() {
  const quickAction = useQuickAction();
  // ios declares it in the app config, android shows it from the first launch on
  React.useEffect(() => {
    if (Platform.OS === 'android') {
      setItems([
        {
          id: 'Conversion',
          title: I18n.t('conversion'),
          icon: 'conversion',
        },
      ]).catch(console.warn);
    }
  }, []);
  React.useEffect(() => {
    if (quickAction) {
      Helper.debug('🎯 Quick action received', quickAction);
      const type = String(quickAction?.id || '').toLowerCase();
      if (type) {
        Amplitude.track('Quick action');
        if (type === 'conversion') {
          goToConversionWithFocus();
        } else {
          goToRatesWithPopToTop();
        }
      }
    }
  }, [quickAction]);
}
