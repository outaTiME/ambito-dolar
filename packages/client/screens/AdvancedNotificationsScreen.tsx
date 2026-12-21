// @ts-nocheck
import AmbitoDolar from '@ambito-dolar/core';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useSelector, useDispatch, shallowEqual } from 'react-redux';

import * as actions from '@/actions';
import CardItemView from '@/components/CardItemView';
import CardView from '@/components/CardView';
import FixedScrollView from '@/components/FixedScrollView';
import withContainer from '@/components/withContainer';
import I18n from '@/config/I18n';
import Helper from '@/utilities/Helper';
import { dismissToNotifications } from '@/utilities/Navigation';

const AdvancedNotificationsScreen = () => {
  // the types alone, a rates update that keeps them does not re-render the switches
  const rateTypes = useSelector(
    ({ rates: { rates } }) =>
      Object.keys(Helper.getAvailableRates(rates) || {}),
    shallowEqual,
  );
  const params = useLocalSearchParams();
  const paramType = params?.type as string;
  const dispatch = useDispatch();
  const notification_settings = useSelector(
    Helper.getNotificationSettingsSelector,
  );
  const onValueChange = (type, value) => {
    const settings = Helper.getNotificationSettings(
      notification_settings,
      {
        rates: {
          [type]: value,
        },
      },
      paramType,
    );
    // the legacy key would keep ccl off whatever the switch says
    if (type === AmbitoDolar.CCL_TYPE) {
      delete settings[paramType].rates[AmbitoDolar.CCL_LEGACY_TYPE];
    }
    dispatch(actions.updateNotificationSettings(settings));
  };
  // a deep link can name a type with no rates, the list owns it
  const unknownType = !notification_settings[paramType]?.rates;
  useFocusEffect(
    React.useCallback(() => {
      if (unknownType) {
        dismissToNotifications();
      }
    }, [unknownType]),
  );
  const getItemView = (type) => {
    const value = AmbitoDolar.isNotificationRateEnabled(
      notification_settings[paramType],
      type,
    );
    return (
      <CardItemView
        key={type}
        title={AmbitoDolar.getRateTitle(type)}
        value={value}
        onValueChange={(value) => {
          onValueChange(type, value);
        }}
      />
    );
  };
  if (unknownType) {
    return null;
  }
  return (
    <FixedScrollView>
      <CardView note={I18n.t('notification_choose_rates_note')} plain>
        {rateTypes.map((type) => getItemView(type))}
      </CardView>
    </FixedScrollView>
  );
};

export default withContainer(AdvancedNotificationsScreen);
