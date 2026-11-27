import * as _ from 'lodash';

import {
  ADD_RATES,
  UPDATE_HISTORICAL_RATES,
  PRUNE_RATES,
  PRUNE,
} from '@/actions/types';
import { dropBehind, dropChanged } from '@/utilities/History';

const INITIAL_STATE = {
  rates: null,
  updated_at: null,
  is_open: null,
  markets: null,
  historical_rates: null,
};

// an unchanged entry keeps its identity, its memoized card skips the update
const keepEqual = (prev, next) =>
  next &&
  _.mapValues(next, (value, key) =>
    _.isEqual(prev?.[key], value) ? prev[key] : value,
  );

const ratesReducer = (state = INITIAL_STATE, { type, payload }) => {
  switch (type) {
    case ADD_RATES: {
      const { rates, markets = null, updated_at, is_open } = payload;
      const same_rates = _.isEqual(state.rates, rates);
      const same_markets = _.isEqual(state.markets, markets);
      // the flag moves on its own, with no change on the rates
      if (
        same_rates &&
        same_markets &&
        state.updated_at === updated_at &&
        state.is_open === is_open
      ) {
        return state;
      }
      // same identity so the rows do not re-render
      const next_rates = same_rates
        ? state.rates
        : keepEqual(state.rates, rates);
      const next_markets = same_markets
        ? state.markets
        : keepEqual(state.markets, markets);
      return {
        ...state,
        rates: next_rates,
        markets: next_markets,
        updated_at,
        is_open,
        // rates and markets share the flat keys of the history
        historical_rates: dropChanged(state.historical_rates, [
          [state.rates, next_rates],
          [state.markets, next_markets],
        ]),
      };
    }
    case UPDATE_HISTORICAL_RATES:
      return {
        ...state,
        historical_rates: dropBehind(payload, state.rates, state.markets),
      };
    case PRUNE_RATES:
    case PRUNE:
      return INITIAL_STATE;
    default:
      return state;
  }
};

export default ratesReducer;
