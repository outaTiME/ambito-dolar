import AmbitoDolar from '@ambito-dolar/core';
import _ from 'lodash';

// the persisted customization over the payload, the excluded types dropped and the rest ordered
export const getSortedRates = (
  rates,
  order,
  orderDirection,
  excludedRates,
  rateTypes,
) => {
  if (rates) {
    // defaults
    order ??= 'default';
    orderDirection ??= 'asc';
    rateTypes ??= Object.keys(rates);
    let chain = _.chain(rates).omit(excludedRates).toPairs();
    if (order === 'default' && orderDirection === 'desc') {
      chain = chain.reverse();
    } else if (order === 'name') {
      chain = chain.orderBy(
        ([type]) => AmbitoDolar.getRateTitle(type),
        orderDirection,
      );
    } else if (order === 'price') {
      chain = chain.orderBy(
        ([, { stats }]) => AmbitoDolar.getRateValue(_.last(stats)),
        orderDirection,
      );
    } else if (order === 'change') {
      chain = chain.orderBy(
        ([, { stats }]) => _.last(stats)[2],
        orderDirection,
      );
    } else if (order === 'update') {
      chain = chain.orderBy(
        ([, { stats }]) => _.last(stats)[0],
        orderDirection,
      );
    } else if (order === 'custom') {
      chain = chain.orderBy(([type]) => {
        // when not rateTypes leave to last (usually when a new rate is added)
        const index = rateTypes.indexOf(type);
        return index > -1 ? index : rateTypes.length;
      }, orderDirection);
    }
    return chain.fromPairs().value();
  }
};
