import _ from 'lodash';

// a changed entry ends on a new stat, only its history drops so the next range refetches it
// the entries come from keepEqual, an unchanged one keeps its identity
export const dropChanged = (historical, entries) => {
  const changed = _.flatMap(entries, ([prev, next]) =>
    _.filter(_.keys(next), (key) => next[key] !== prev?.[key]),
  );
  return historical && _.omit(historical, changed);
};

// a response read before the last rates update ends behind its entry, it stays out of the cache
export const dropBehind = (historical, rates, markets) =>
  _.omitBy(historical, (stats, key) => {
    // a rate wins a collision, as in the backend
    const last = _.last((rates?.[key] ?? markets?.[key])?.stats);
    // a bcra correction keeps its date, the history written before the rates may already carry it
    return Date.parse(_.last(stats)?.[0]) < Date.parse(last?.[0]);
  });

// the previous point closes the difference, the history keeps no close of its own
export const closeOnPrevious = (stats) =>
  stats.map((stat, index) => [
    stat[0],
    stat[1],
    stat[2],
    stats[index - 1]?.[1] ?? stat[3],
  ]);
