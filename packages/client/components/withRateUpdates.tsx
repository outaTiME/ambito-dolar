// @ts-nocheck
import NetInfo from '@react-native-community/netinfo';
import * as Notifications from 'expo-notifications';
import React from 'react';
import { AppState } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';

import * as actions from '@/actions';
import I18n from '@/config/I18n';
import Settings from '@/config/settings';
import * as WidgetKit from '@/modules/widgetkit';
import { reloadWidgets } from '@/modules/widgets';
import Helper from '@/utilities/Helper';
import { getPollInterval } from '@/utilities/Polling';
import Sentry from '@/utilities/Sentry';

// half the tick and flat across cadences, absorbs its drift so a foreground entry can refresh early
const SLACK = Settings.RATES_REFRESH_INTERVAL / 2;

// a leaf, the tick must not re-render the hoc chain every interval
// the only periodic trigger, the in-flight guard drops its second mount call
const RatesTick = ({ fetchRates }) => {
  const now = Helper.useNow();
  React.useEffect(() => {
    fetchRates();
  }, [now, fetchRates]);
  return null;
};

const withRateUpdates = (Component) => (props) => {
  const dispatch = useDispatch();
  const [loadingError, setLoadingError] = React.useState(false);
  const inFlightRef = React.useRef(false);
  const failedRef = React.useRef(false);
  const lastFetchAtRef = React.useRef();
  // what the last payload asked for, read by the next fetch
  const cadenceRef = React.useRef();
  const updatedAt = useSelector((state) => state.rates.updated_at);
  const updatedAtRef = React.useRef(updatedAt);
  // a cold start is an open too, no change event fires when the app mounts already active
  const openedAt = React.useRef(Date.now());
  const showUpdateToastRef = Helper.useSelectorRef(
    (state) => state.application.show_update_toast,
  );
  const setActivityToast = Helper.useSharedSetter('activityToast');
  // announces an update landing within the window of an open
  const announceUpdate = React.useCallback(async () => {
    const landedAt = Date.now();
    // a push tap answer lands before the active event, it waits for the open
    if (AppState.currentState !== 'active') {
      await new Promise((resolve) => {
        const subscription = AppState.addEventListener('change', (state) => {
          if (state === 'active') {
            subscription.remove();
            resolve();
          }
        });
      });
    }
    if (
      Math.abs(landedAt - openedAt.current) > Settings.FOREGROUND_TOAST_WINDOW
    ) {
      return;
    }
    Helper.debug('🍞 Update announced');
    // the haptic outlives the toast switch, it still says the rates on screen are fresh
    Helper.notificationHaptic();
    showUpdateToastRef.current !== false &&
      setActivityToast(I18n.t('rates_updated'));
  }, [setActivityToast, showUpdateToastRef]);
  const isOpenRef = Helper.useSelectorRef((state) => state.rates.is_open);
  // not deeper, withLocalization renders nothing at first
  // the tick stops exactly where the retry button takes over, same test AppContainer makes
  Helper.useTickProvider(!loadingError || Helper.isValid(props.rates));
  // through refs, the tick effect needs a stable identity
  const fetchRates = React.useCallback(
    async ({ force = false } = {}) => {
      if (inFlightRef.current) {
        Helper.debug('🔒 Fetch already in flight');
        return;
      }
      const fetchedAt = Date.now();
      const interval = getPollInterval(
        cadenceRef.current,
        isOpenRef.current,
        Settings.RATES_REFRESH_INTERVAL,
      );
      // negative elapsed would freeze polling, same as the ios widget
      const elapsed = fetchedAt - lastFetchAtRef.current;
      if (!force && elapsed >= 0 && elapsed < interval - SLACK) {
        Helper.debug('💤 Too soon since the last fetch');
        return;
      }
      if (!force && failedRef.current && !updatedAtRef.current) {
        Helper.debug('🛑 Waiting for the retry button');
        return;
      }
      const previousUpdatedAt = updatedAtRef.current;
      const initial = !previousUpdatedAt;
      Helper.debug('💫 Fetching rates', { initial });
      inFlightRef.current = true;
      lastFetchAtRef.current = fetchedAt;
      setLoadingError(false);
      try {
        const data = await Helper.getRates();
        // an answer with nothing renderable is a failure, the same rule both widgets apply
        if (!Helper.isValid(Helper.getAvailableRates(data?.rates))) {
          throw new Error('Rates payload has nothing renderable');
        }
        cadenceRef.current = data?.cadence;
        if (initial) {
          await Helper.delay();
        }
        const updated_at = data?.updated_at;
        dispatch(actions.addRates(data));
        // not in the effect, a trigger between would repeat the side effects
        updatedAtRef.current = updated_at;
        failedRef.current = false;
        if (updated_at === previousUpdatedAt) {
          Helper.debug('✅ Rates already updated', updated_at);
          return;
        }
        Sentry.addBreadcrumb({
          message: 'Rates update event',
          data: updated_at,
        });
        Helper.debug('⚡️ Rates updated', updated_at, previousUpdatedAt);
        dispatch(actions.registerApplicationDownloadRates());
        WidgetKit.reloadAllTimelines();
        reloadWidgets();
        // an unattended build shows none, it would land in a capture or a test
        if (!Settings.UNATTENDED && previousUpdatedAt) {
          announceUpdate();
        }
      } catch (error) {
        console.warn('Unable to get rates', error);
        failedRef.current = true;
        if (initial) {
          // same wait as the success path, a fast failure would flash the retry button back in
          await Helper.delay();
        }
        setLoadingError(true);
      } finally {
        inFlightRef.current = false;
      }
    },
    [announceUpdate, dispatch, isOpenRef],
  );
  React.useEffect(() => {
    const cleared = updatedAtRef.current && !updatedAt;
    // synced before the fetch, it marks an initial load
    updatedAtRef.current = updatedAt;
    if (cleared) {
      Helper.debug('💨 Store cleared');
      fetchRates({ force: true });
    }
  }, [updatedAt, fetchRates]);
  React.useEffect(() => {
    // the open mark, registered first so a waiting announce reads the new one
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        openedAt.current = Date.now();
      }
    });
    return () => {
      subscription.remove();
      // the js runtime outlives the android activity, a late landing must not announce on the next open
      openedAt.current = 0;
    };
  }, []);
  React.useEffect(() => {
    // a push brings rates the screen may not show yet, received with the app open or tapped
    const subscriptions = [
      Notifications.addNotificationReceivedListener(() => {
        Helper.debug('🔔 Notification received');
        fetchRates({ force: true });
      }),
      Notifications.addNotificationResponseReceivedListener(() => {
        Helper.debug('🔔 Notification tapped');
        fetchRates({ force: true });
      }),
    ];
    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, [fetchRates]);
  const offlineRef = React.useRef(false);
  React.useEffect(() => {
    // isConnected is nullable, unknown must not count as offline
    return NetInfo.addEventListener(({ isConnected }) => {
      if (isConnected === false) {
        offlineRef.current = true;
      } else if (
        // netinfo repeats the event
        isConnected &&
        offlineRef.current &&
        failedRef.current &&
        !inFlightRef.current &&
        updatedAtRef.current
      ) {
        offlineRef.current = false;
        Helper.debug('📶 Network back');
        fetchRates({ force: true });
      }
    });
  }, [fetchRates]);
  return (
    <>
      <RatesTick fetchRates={fetchRates} />
      <Component
        {...{
          ...props,
          loadingError,
          fetchRates,
        }}
      />
    </>
  );
};

export default withRateUpdates;
