// @ts-nocheck
import AmbitoDolar from '@ambito-dolar/core';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import * as _ from 'lodash';
import React from 'react';
import { Text, View, Alert, StyleSheet } from 'react-native';
import { useSelector, useDispatch, shallowEqual } from 'react-redux';

import * as actions from '@/actions';
import CardItemView from '@/components/CardItemView';
import CardView from '@/components/CardView';
import FixedScrollView from '@/components/FixedScrollView';
import SegmentedControlTab from '@/components/SegmentedControl';
import VictoryRateChartView from '@/components/VictoryRateChartView';
import withContainer from '@/components/withContainer';
import I18n from '@/config/I18n';
import { getKind, useKindItems } from '@/config/kinds';
import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';
import { openDetails } from '@/utilities/Navigation';

const SpreadCardItemView = ({ rateType, change, rowChange, colorChange }) => {
  const { theme, fonts } = Helper.useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        columnGap: Settings.SMALL_PADDING,
        // same as CardItemView
        paddingHorizontal: Settings.PADDING,
        paddingVertical: Settings.CARD_PADDING + Settings.SMALL_PADDING,
      }}
    >
      <Text style={[fonts.body, { flex: 40 }]} numberOfLines={1}>
        {AmbitoDolar.getRateTitle(rateType)}
      </Text>
      <Text
        style={[
          fonts.body,
          {
            flex: 25,
            color: Settings.getGrayColor(theme),
            textAlign: 'right',
          },
        ]}
        numberOfLines={1}
      >
        {change}
      </Text>
      <Text
        style={[
          fonts.body,
          {
            // same share as the victory chart header, of the row without its gaps
            flex: 35,
            color: Helper.getChangeColor(colorChange, theme),
            textAlign: 'right',
          },
        ]}
        numberOfLines={1}
        ellipsizeMode="middle"
      >
        {rowChange}
      </Text>
    </View>
  );
};

const Spreads = ({ type, stat }) => {
  // the same formats as a rate detail
  const { formatChange, getViewProps } = getKind('rates');
  const { formatRowChange, getColorChange } = getViewProps();
  const rates = Helper.useRates(true);
  const rateValue = AmbitoDolar.getRateValue(stat);
  // every available rate carries stats, getAvailableRates drops the rest
  const items = Object.keys(rates || {})
    .filter((itemType) => itemType !== type)
    .map((itemType) => {
      const itemRateValue = AmbitoDolar.getRateValue(
        _.last(rates[itemType].stats),
      );
      // the other rate stands as the previous close, the change truncated
      const spreadStat = [
        null,
        rateValue,
        AmbitoDolar.getNumber((rateValue / itemRateValue - 1) * 100),
        itemRateValue,
      ];
      return (
        <SpreadCardItemView
          {...{
            rateType: itemType,
            change: formatChange(itemType, spreadStat),
            rowChange: formatRowChange(spreadStat),
            colorChange: getColorChange(spreadStat),
          }}
          key={itemType}
        />
      );
    });
  // a single rate shown has nothing to compare, an empty card would leave its title alone
  if (items.length === 0) {
    return null;
  }
  return (
    <CardView title={I18n.t('spreads')} plain>
      {items}
    </CardView>
  );
};

// no stats keeps the hooks running until the redirect lands
const EMPTY_STATS = [];

// the old moderateScale(300) of the column, 150 plus 3/7 of its width, laid out natively
// the strut sits 4 CONTENT_MARGIN inside the column, two from ContentView and two from CardView
// https://github.com/nirsky/react-native-size-matters/blob/master/lib/scaling-utils.js#L7
const CHART_HEIGHT_BASE = 150 + (Settings.CONTENT_MARGIN * 4 * 3) / 7;

const RateDetailScreen = ({ kind }) => {
  const {
    excludedKey,
    formatValue,
    formatChange,
    hasSpreads,
    summaryTitle,
    previousLabel,
    formatDate,
  } = getKind(kind);
  const rates = useKindItems(kind);
  const params = useLocalSearchParams();
  const [rangeIndex, setRangeIndex] = React.useState(0);
  const prev_rangeIndex = Helper.usePrevious(rangeIndex);
  const type = params?.type as string;
  const chartProps = React.useMemo(
    () => getKind(kind).getViewProps(type),
    [kind, type],
  );
  const ranges = getKind(kind).getRanges(type);
  const rangeLabels = ranges.map(({ label }) => label);
  // own keys only, a deep link to constructor would read the prototype
  const rate = _.has(rates, type) ? rates[type] : undefined;
  // the type alone, a change on another rate keeps its history
  const { historical_stats, excluded_rates } = useSelector(
    ({ rates: { historical_rates }, application }) => ({
      historical_stats: historical_rates?.[type],
      excluded_rates: application[excludedKey],
    }),
    shallowEqual,
  );
  React.useEffect(() => {
    const list = kind ?? 'rates';
    openDetails[list] = type;
    return () => {
      if (openDetails[list] === type) {
        delete openDetails[list];
      }
    };
  }, [kind, type]);
  const navigation = useNavigation();
  // an instant detail gets its animation back 1 s after it mounts, so the way back slides
  // a timer, android can skip transitionEnd, 1 s because ios pushes only once a modal is gone
  React.useEffect(() => {
    if (params?.instant) {
      const timer = setTimeout(() => {
        navigation.setOptions({ animation: 'default' });
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [params?.instant, navigation]);
  // pops its own stack only, from another tab or under a modal too, without moving the user
  React.useEffect(() => {
    if (!type || !rate || (excluded_rates || []).includes(type)) {
      navigation.dispatch({
        type: 'POP_TO_TOP',
        target: navigation.getState().key,
      });
    }
  }, [excluded_rates, type, rate, navigation]);
  const base_stats = rate?.stats ?? EMPTY_STATS;
  const stat = base_stats[base_stats.length - 1];
  const [loading, setLoading] = React.useState(false);
  const dispatch = useDispatch();
  const inFlightRef = React.useRef();
  const behindRef = React.useRef(false);
  // both effects can fire on one render, the shared promise keeps it to one
  const updateHistoricalRates = React.useCallback(() => {
    if (!inFlightRef.current) {
      const fetchHistoricalRates = () => {
        Helper.debug('💫 Fetching historical rates');
        return Helper.getHistoricalRates().then((rates) => {
          dispatch(actions.updateHistoricalRates(rates));
          dispatch(actions.registerApplicationDownloadHistoricalRates());
        });
      };
      inFlightRef.current = fetchHistoricalRates()
        // an update during the fetch leaves it behind, one more fetch inside the same promise
        .then(() => behindRef.current && fetchHistoricalRates())
        .finally(() => {
          inFlightRef.current = undefined;
          behindRef.current = false;
        });
    }
    return inFlightRef.current;
  }, [dispatch]);
  const [chartStats, setChartStats] = React.useState(base_stats);
  React.useEffect(() => {
    // ignore initial
    if (prev_rangeIndex !== undefined) {
      const applyRange = () => {
        if (rangeIndex > 0) {
          // a dropped history keeps the chart drawing until the refetch
          if (historical_stats?.length > 0) {
            const next = AmbitoDolar.getStatsInRange(
              historical_stats,
              ranges[rangeIndex].from,
            );
            // a refetch brings the same range in a new array, the chart keeps its draw
            setChartStats((prev) => (_.isEqual(prev, next) ? prev : next));
          }
        } else {
          setChartStats(base_stats);
        }
      };
      // a range change with its data at hand draws at once, store updates keep the debounce
      if (
        prev_rangeIndex !== rangeIndex &&
        (rangeIndex === 0 || historical_stats?.length > 0)
      ) {
        applyRange();
        return;
      }
      const timer_id = setTimeout(applyRange, Settings.ANIMATION_DURATION);
      return () => clearTimeout(timer_id);
    }
  }, [rangeIndex, historical_stats, base_stats, ranges]);
  // refetch when an update drops the cached history
  React.useEffect(() => {
    if (rangeIndex > 0 && !historical_stats) {
      // a range change waiting on the fetch in flight gets the alert if the next one fails
      behindRef.current = !!inFlightRef.current;
      // a failure keeps the chart drawn, the next range tap retries
      updateHistoricalRates().catch(_.noop);
    }
  }, [historical_stats, base_stats]);
  // update data on charts
  React.useEffect(() => {
    const range_updated =
      prev_rangeIndex !== undefined && prev_rangeIndex !== rangeIndex;
    // per type, a dropped history or a cache from before markets lacks it
    if (range_updated && rangeIndex > 0 && !historical_stats) {
      setLoading(true);
      // a failure waits at least ANIMATION_DURATION from the tap, a fast dialog would flash
      const minimumWait = Helper.delay();
      updateHistoricalRates()
        .catch(() =>
          minimumWait.then(() => {
            // back to the week, the previous range would fetch again and bounce alerts
            setRangeIndex(0);
            Alert.alert(
              I18n.t('detail_loading_error'),
              '',
              [{ text: I18n.t('accept') }],
              { cancelable: false },
            );
          }),
        )
        .finally(() => {
          setLoading(false);
        });
    }
  }, [rangeIndex, historical_stats]);
  const onRawDetail = () => getKind(kind).goToRawDetail(type, rangeIndex);
  if (!stat) {
    return null;
  }
  return (
    <FixedScrollView>
      {/* a single stat has nothing to filter, a new market until its next value */}
      {base_stats.length > 1 && (
        <SegmentedControlTab
          values={rangeLabels}
          selectedIndex={rangeIndex}
          onTabPress={setRangeIndex}
          enabled={loading === false}
        />
      )}
      <CardView style={{ flex: 1 }} plain>
        <View style={{ flexGrow: 1 }}>
          {/* the header alone when there is no line to draw */}
          {chartStats.length > 1 && (
            // stretch alone gives the aspectRatio strut a smaller width
            <View
              style={{
                width: '100%',
                marginTop: CHART_HEIGHT_BASE,
                aspectRatio: 7 / 3,
              }}
            />
          )}
          <View
            style={[
              chartStats.length > 1 && StyleSheet.absoluteFill,
              { padding: Settings.PADDING },
            ]}
          >
            <VictoryRateChartView
              stats={chartStats}
              formatValue={chartProps.formatValue}
              getColorChange={chartProps.getColorChange}
              formatDate={chartProps.formatDate}
              formatChange={chartProps.formatRowChange}
              formatAxis={chartProps.formatAxis}
            />
          </View>
        </View>
        <CardItemView title={I18n.t('show_detail')} onAction={onRawDetail} />
      </CardView>
      <CardView title={I18n.t(summaryTitle)} plain>
        <CardItemView
          title={I18n.t('variation')}
          value={formatChange(type, stat)}
        />
        <CardItemView
          title={I18n.t(previousLabel)}
          value={formatValue(type, stat[3])}
        />
      </CardView>
      {rate.max_date && rate.max != null && (
        <CardView plain>
          <CardItemView
            title={I18n.t('all-time_high')}
            titleDetail={formatDate(type, rate.max_date, 'detail')}
            value={formatValue(type, rate.max)}
          />
        </CardView>
      )}
      {hasSpreads && (
        <Spreads
          {...{
            type,
            stat,
          }}
        />
      )}
      <CardView title={I18n.t('source')} plain>
        <CardItemView title={rate.provider} />
      </CardView>
    </FixedScrollView>
  );
};

export default withContainer(RateDetailScreen);
