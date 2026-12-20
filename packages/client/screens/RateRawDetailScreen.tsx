// @ts-nocheck
import AmbitoDolar from '@ambito-dolar/core';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import * as _ from 'lodash';
import React from 'react';
import { shallowEqual, useSelector } from 'react-redux';

import CardItemView from '@/components/CardItemView';
import FixedFlatList from '@/components/FixedFlatList';
import withContainer from '@/components/withContainer';
import { getKind, useKindItems } from '@/config/kinds';
import Helper from '@/utilities/Helper';
import { closeOnPrevious } from '@/utilities/History';

// the formats and color sense come from the kind
const RateRawDetailItem = ({
  stat,
  formatValue,
  formatDate,
  formatRowChange,
  getColorChange,
}) => {
  const { theme } = Helper.useTheme();
  return (
    <CardItemView
      title={formatValue(stat[1])}
      titleDetail={formatDate(stat[0], 'detail')}
      value={formatRowChange(stat)}
      valueStyle={{
        color: Helper.getChangeColor(getColorChange(stat), theme),
      }}
    />
  );
};

// no stats keeps the hooks running until the redirect lands
const EMPTY_STATS = [];

const RateRawDetailScreen = ({ kind }) => {
  const { excludedKey } = getKind(kind);
  const rates = useKindItems(kind);
  const params = useLocalSearchParams();
  const type = params?.type as string;
  const rangeIndex = Number(params?.rangeIndex || 0);
  // own keys only, a deep link to constructor would read the prototype
  const rate = _.has(rates, type) ? rates[type] : undefined;
  const viewProps = React.useMemo(
    () => getKind(kind).getViewProps(type),
    [kind, type],
  );
  const { historical_stats, excluded_rates } = useSelector(
    ({ rates: { historical_rates }, application }) => ({
      historical_stats: historical_rates?.[type],
      excluded_rates: application[excludedKey],
    }),
    shallowEqual,
  );
  const navigation = useNavigation();
  // the detail below pops both, a deep link opens it alone and it pops its own stack
  React.useEffect(() => {
    const { key, routes } = navigation.getState();
    if (
      (!type || !rate || (excluded_rates || []).includes(type)) &&
      !routes.some(
        (route) => route.name === '[type]' && route.params?.type === type,
      )
    ) {
      navigation.dispatch({ type: 'POP_TO_TOP', target: key });
    }
  }, [excluded_rates, type, rate, navigation]);
  const base_stats = rate?.stats ?? EMPTY_STATS;
  const prev_historical_stats = Helper.usePrevious(historical_stats);
  const prevChartStatsRef = React.useRef();
  // prev_historical_stats feeds the render after the type drops its history, the memo then holds it
  // it stays out of the deps on purpose, the compiler skips this screen for it
  const chartStats = React.useMemo(() => {
    const stats = historical_stats || prev_historical_stats;
    // same ranges as the detail that opened this one, a deep link past them takes the widest
    const ranges = getKind(kind).getRanges(type);
    const next =
      rate && stats?.length > 0 && rangeIndex > 0
        ? AmbitoDolar.getStatsInRange(
            stats,
            (ranges[rangeIndex] ?? _.last(ranges)).from,
          )
        : base_stats;
    // a refetch brings the same range in a new array, the list keeps its rows
    return _.isEqual(prevChartStatsRef.current, next)
      ? prevChartStatsRef.current
      : next;
  }, [kind, rangeIndex, historical_stats, type, base_stats]);
  React.useEffect(() => {
    prevChartStatsRef.current = chartStats;
  });
  const title = React.useMemo(
    () =>
      chartStats.length > 0
        ? getKind(kind).formatRange(
            type,
            chartStats[0][0],
            chartStats[chartStats.length - 1][0],
          )
        : undefined,
    [chartStats, kind, type],
  );
  // the stats come ascending, newest first on screen
  const data = React.useMemo(
    () =>
      closeOnPrevious(chartStats)
        .reverse()
        .map((stat) => ({
          component: <RateRawDetailItem {...viewProps} stat={stat} />,
        })),
    [chartStats, viewProps],
  );
  if (!rate) {
    return null;
  }
  return (
    <FixedFlatList
      {...{
        title,
        data,
      }}
    />
  );
};

export default withContainer(RateRawDetailScreen);
