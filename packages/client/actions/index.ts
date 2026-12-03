// @ts-nocheck
import AmbitoDolar from '@ambito-dolar/core';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import * as _ from 'lodash';

import {
  NOTIFICATIONS_REGISTER_PENDING,
  NOTIFICATIONS_REGISTER_SUCCESS,
  NOTIFICATIONS_REGISTER_ERROR,
  REGISTER_DEVICE_SYNCED,
  APP_REVIEW,
  UPDATE_NOTIFICATION_SETTINGS,
  APP_UPDATE,
  APP_USAGE_DAY,
  APP_USAGE,
  APP_CONVERSION,
  APP_DOWNLOAD_RATES,
  APP_DOWNLOAD_HISTORICAL_RATES,
  APP_DETAILED_RATES,
  CHANGE_APPEARANCE,
  CHANGE_RATE_ORDER,
  CHANGE_RATE_ORDER_DIRECTION,
  EXCLUDE_RATE,
  UPDATE_RATE_TYPES,
  RESTORE_CUSTOMIZATION,
  EXCLUDE_MARKET,
  UPDATE_MARKET_TYPES,
  RESTORE_MARKETS_CUSTOMIZATION,
  SHOW_UPDATE_TOAST,
  USE_RELATIVE_DATES,
  APP_IGNORE_DONATION,
  APP_REGISTER_DONATION,
  ADD_RATES,
  UPDATE_HISTORICAL_RATES,
  PRUNE_RATES,
  PRUNE,
} from '@/actions/types';
import Settings from '@/config/settings';
import Amplitude from '@/utilities/Amplitude';
import Helper from '@/utilities/Helper';

export const addRates = (payload) => ({
  type: ADD_RATES,
  payload,
});

export const updateHistoricalRates = (payload) => ({
  type: UPDATE_HISTORICAL_RATES,
  payload,
});

const doRegisterDevice = (dispatch, state, value = {}) => {
  // send notification settings in each call to avoid error handling
  const {
    application: { notification_settings, push_token, last_register_hash },
  } = state;
  const data = {
    push_token: value?.push_token ?? push_token,
    app_version: Settings.APP_VERSION,
    notification_settings,
  };
  // skip when payload matches the last synced one
  const hash = Helper.getHashId(data);
  if (last_register_hash === hash) {
    Helper.debug('Skip register-device, hash unchanged', hash);
    return Promise.resolve();
  }
  Helper.debug('Registration or interaction on device', data);
  return Helper.registerDevice(data).then(async ({ notificationSettings }) => {
    if (notificationSettings) {
      Helper.debug(
        'Update notification settings from remote',
        notificationSettings,
      );
      // update notification settings from server
      await dispatch({
        type: UPDATE_NOTIFICATION_SETTINGS,
        payload: notificationSettings,
      });
    }
    // hash with server-echoed settings so next call can skip
    const finalHash = notificationSettings
      ? Helper.getHashId({
          ...data,
          notification_settings: notificationSettings,
        })
      : hash;
    await dispatch({
      type: REGISTER_DEVICE_SYNCED,
      payload: finalHash,
    });
    return Promise.resolve();
  });
};

const doRegisterDeviceForNotifications = (dispatch, getState) =>
  // retry to handle keychain or network issues
  AmbitoDolar.promiseRetry((retry) =>
    Notifications.getExpoPushTokenAsync({
      projectId: Constants.expoConfig.extra.eas.projectId,
    })
      .then(({ data: push_token }) =>
        // fresh state per attempt, a toggle during the backoff would be overwritten
        doRegisterDevice(dispatch, getState(), { push_token }).then(
          () => push_token,
        ),
      )
      .catch(retry),
  );

export const registerDeviceForNotifications =
  () => async (dispatch, getState) => {
    await dispatch({
      type: NOTIFICATIONS_REGISTER_PENDING,
    });
    return doRegisterDeviceForNotifications(dispatch, getState)
      .then((push_token) =>
        dispatch({
          type: NOTIFICATIONS_REGISTER_SUCCESS,
          payload: push_token,
        }),
      )
      .catch((error) => {
        if (__DEV__) {
          console.warn('Unable to register device for notifications', error);
        }
        return dispatch({
          type: NOTIFICATIONS_REGISTER_ERROR,
        });
      });
  };

export const registerApplicationReview = (payload) => ({
  type: APP_REVIEW,
  payload,
});

// coalesce rapid toggles into one POST
const debouncedSyncSettings = _.debounce((dispatch, getState) => {
  doRegisterDevice(dispatch, getState()).catch((error) => {
    if (__DEV__) {
      console.warn('Unable to sync notification settings', error);
    }
  });
}, 500);

export const updateNotificationSettings =
  (settings) => async (dispatch, getState) => {
    const previous = getState().application.notification_settings;
    if (_.isEqual(previous, settings)) {
      Helper.debug('Skip notification settings update, deep-equal');
      return;
    }
    await dispatch({
      type: UPDATE_NOTIFICATION_SETTINGS,
      payload: settings,
    });
    debouncedSyncSettings(dispatch, getState);
  };

export const registerApplicationUpdate = (payload) => ({
  type: APP_UPDATE,
  payload,
});

export const registerApplicationUsage = () => ({
  type: APP_USAGE,
});

export const registerApplicationUsageDay = () => ({
  type: APP_USAGE_DAY,
});

export const registerApplicationConversion = () => ({
  type: APP_CONVERSION,
});

export const registerApplicationDownloadRates = () => ({
  type: APP_DOWNLOAD_RATES,
});

export const registerApplicationDownloadHistoricalRates = () => ({
  type: APP_DOWNLOAD_HISTORICAL_RATES,
});

export const registerApplicationRateDetail = () => ({
  type: APP_DETAILED_RATES,
});

export const changeAppearance = (payload) => ({
  type: CHANGE_APPEARANCE,
  payload,
});

export const changeRateOrder = (payload) => ({
  type: CHANGE_RATE_ORDER,
  payload,
});

export const changeRateOrderDirection = (payload) => ({
  type: CHANGE_RATE_ORDER_DIRECTION,
  payload,
});

export const excludeRate = (type, value) => ({
  type: EXCLUDE_RATE,
  payload: {
    type,
    value,
  },
});

export const updateRateTypes = (payload) => ({
  type: UPDATE_RATE_TYPES,
  payload,
});

export const restoreCustomization = () => ({
  type: RESTORE_CUSTOMIZATION,
});

export const excludeMarket = (type, value) => ({
  type: EXCLUDE_MARKET,
  payload: {
    type,
    value,
  },
});

export const updateMarketTypes = (payload) => ({
  type: UPDATE_MARKET_TYPES,
  payload,
});

export const restoreMarketsCustomization = () => ({
  type: RESTORE_MARKETS_CUSTOMIZATION,
});

export const showUpdateToast = (payload) => ({
  type: SHOW_UPDATE_TOAST,
  payload,
});

export const changeRelativeDates = (payload) => ({
  type: USE_RELATIVE_DATES,
  payload,
});

export const ignoreApplicationDonation = () => ({
  type: APP_IGNORE_DONATION,
});

export const registerApplicationDonation = () => (dispatch) => {
  dispatch({ type: APP_REGISTER_DONATION });
  Amplitude.track('Donation');
};

export const clearRates = () => ({
  type: PRUNE_RATES,
});

export const clearStore = () => ({
  type: PRUNE,
});
