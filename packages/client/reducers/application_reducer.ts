// same generator as nanoid/non-secure, 21 chars of the url alphabet
import { nanoid } from '@reduxjs/toolkit';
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
  PRUNE,
} from '@/actions/types';
import DateUtils from '@/utilities/Date';

const INITIAL_STATE: Record<string, any> = {
  push_token: null,
  sending_push_token: false,
  last_review: null,
  last_version_reviewed: null,
  notification_settings: null,
  last_register_hash: null,
  // statistics
  last_day_used: null,
  usages: 0,
  days_used: 0,
  conversions: 0,
  downloaded_rates: 0,
  downloaded_historical_rates: 0,
  detailed_rates: 0,
  appearance: null,
  rate_order: null,
  rate_order_direction: null,
  excluded_rates: null,
  rate_types: null,
  excluded_markets: null,
  market_types: null,
  show_update_toast: true,
  use_relative_dates: true,
  // version check
  version: null,
  app_updated: null,
  ignore_donation_days_used: 0,
  ignore_donation_count: 0,
  // identifier to handle errors and support
  installation_id: nanoid(),
};

const increment = (state, key, extra = {}) => ({
  ...state,
  [key]: (state[key] ?? 0) + 1,
  ...extra,
});

// value true keeps the type visible, false excludes it
const exclude = (state, key, { type, value }) => ({
  ...state,
  [key]:
    value === true
      ? _.without(state[key], type)
      : [type].concat(state[key] ?? []),
});

const applicationReducer = (state = INITIAL_STATE, action) => {
  switch (action.type) {
    case NOTIFICATIONS_REGISTER_PENDING:
      return {
        ...state,
        push_token: null,
        sending_push_token: true,
      };
    case NOTIFICATIONS_REGISTER_SUCCESS:
      return {
        ...state,
        push_token: action.payload,
        sending_push_token: false,
      };
    case NOTIFICATIONS_REGISTER_ERROR:
      return { ...state, sending_push_token: false };
    case REGISTER_DEVICE_SYNCED:
      return { ...state, last_register_hash: action.payload };
    case APP_REVIEW:
      return {
        ...state,
        last_review: Date.now(),
        last_version_reviewed: action.payload,
      };
    case UPDATE_NOTIFICATION_SETTINGS:
      return { ...state, notification_settings: action.payload };
    case APP_UPDATE:
      return {
        ...state,
        version: action.payload,
        app_updated: Date.now(),
      };
    case APP_USAGE_DAY: {
      const current_date = DateUtils.get();
      if (
        state.last_day_used &&
        current_date.isSame(state.last_day_used, 'day')
      ) {
        return state;
      }
      return increment(state, 'days_used', {
        last_day_used: current_date.format(),
      });
    }
    case APP_USAGE:
      return increment(state, 'usages');
    case APP_CONVERSION:
      return increment(state, 'conversions');
    case APP_DOWNLOAD_RATES:
      return increment(state, 'downloaded_rates');
    case APP_DOWNLOAD_HISTORICAL_RATES:
      return increment(state, 'downloaded_historical_rates');
    case APP_DETAILED_RATES:
      return increment(state, 'detailed_rates');
    case CHANGE_APPEARANCE:
      return { ...state, appearance: action.payload };
    case CHANGE_RATE_ORDER:
      return { ...state, rate_order: action.payload };
    case CHANGE_RATE_ORDER_DIRECTION:
      return { ...state, rate_order_direction: action.payload };
    case EXCLUDE_RATE:
      return exclude(state, 'excluded_rates', action.payload);
    case UPDATE_RATE_TYPES:
      return { ...state, rate_types: action.payload };
    case RESTORE_CUSTOMIZATION:
      return {
        ...state,
        rate_order: null,
        rate_order_direction: null,
        excluded_rates: null,
        rate_types: null,
      };
    case EXCLUDE_MARKET:
      return exclude(state, 'excluded_markets', action.payload);
    case UPDATE_MARKET_TYPES:
      return { ...state, market_types: action.payload };
    case RESTORE_MARKETS_CUSTOMIZATION:
      return {
        ...state,
        excluded_markets: null,
        market_types: null,
      };
    case SHOW_UPDATE_TOAST:
      return { ...state, show_update_toast: action.payload };
    case USE_RELATIVE_DATES:
      return { ...state, use_relative_dates: action.payload };
    case APP_IGNORE_DONATION:
      return {
        ...state,
        ignore_donation_days_used: state.days_used ?? 0,
        ignore_donation_count: (state.ignore_donation_count ?? 0) + 1,
      };
    case APP_REGISTER_DONATION:
      return {
        ...state,
        ignore_donation_days_used: 0,
        ignore_donation_count: 0,
      };
    case PRUNE:
      return {
        ...INITIAL_STATE,
        // preserve
        installation_id: state.installation_id,
      };

    default:
      return state;
  }
};

export default applicationReducer;
