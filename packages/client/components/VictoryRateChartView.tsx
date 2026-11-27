// @ts-nocheck
import AmbitoDolar from '@ambito-dolar/core';
import { useLayout } from '@react-native-community/hooks';
import React from 'react';
import { View, Text } from 'react-native';
import Animated, {
  useDerivedValue,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { clamp } from 'react-native-redash';
import {
  VictoryChart,
  VictoryArea,
  VictoryAxis,
  VictoryLabel,
} from 'victory-native';

import AnimatedChartView from '@/components/AnimatedChartView';
import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';
import { closeOnPrevious } from '@/utilities/History';

const AXIS_FONT_SIZE = 10;
const TICKS_X = Settings.MAX_NUMBER_OF_STATS;
const TICKS_Y = 5;
const AXIS_TICK_SIZE = 5;
const AXIS_LABEL_PADDING = Settings.PADDING - AXIS_TICK_SIZE;
const AXIS_OFFSET = AXIS_TICK_SIZE + AXIS_LABEL_PADDING;

const RateChartHeaderView = ({ stats, selectionIndex }) => {
  const { theme, fonts } = Helper.useTheme();
  // force valid index using clamp to avoid errors on fast change between details
  const selected_stat = useDerivedValue(() =>
    selectionIndex.value === null
      ? stats[stats.length - 1]
      : stats[clamp(selectionIndex.value, 0, stats.length - 1)],
  );
  const timestamp = useDerivedValue(() => selected_stat.value.timestamp);
  const rate_value = useDerivedValue(() => selected_stat.value.value);
  const change_styles = useAnimatedStyle(() => ({
    color: selected_stat.value.change_color,
  }));
  const change = useDerivedValue(() => selected_stat.value.change);
  return (
    <>
      <Animated.Text
        style={[
          fonts.subhead,
          {
            color: Settings.getGrayColor(theme),
            marginBottom: Settings.SMALL_PADDING,
          },
        ]}
        numberOfLines={1}
      >
        {timestamp}
      </Animated.Text>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
        <Animated.Text style={[fonts.title, { flex: 1 }]} numberOfLines={1}>
          {rate_value}
        </Animated.Text>
        <Animated.Text
          style={[
            fonts.body,
            // the share of the spreads change column, the rate keeps the rest on a large font
            { width: '35%', textAlign: 'right' },
            change_styles,
          ]}
          numberOfLines={1}
          ellipsizeMode="middle"
        >
          {change}
        </Animated.Text>
      </View>
    </>
  );
};

const withAxisDimension = (Component) => (props) => {
  const {
    domain: {
      y: [, max_y],
    },
    formatAxis,
  } = props;
  // force onLayout on every stats update, they carry the data and the theme colors
  const reloadKey = React.useMemo(() => Date.now(), [props.stats]);
  const [layoutData, setLayoutData] = React.useState();
  const onLayout = ({
    nativeEvent: {
      layout: { width, height },
    },
  }) => {
    const axis_y_width = Helper.roundToNearestEven(width);
    const axis_font_height = Helper.roundToNearestEven(height);
    // fire updates together to keep the data / render in sync
    setLayoutData({
      ...props,
      axis_y_width,
      axis_font_height,
    });
  };
  const { theme } = Helper.useTheme();
  return (
    <>
      <Text
        // font scaling is disabled on SVG
        allowFontScaling={false}
        onLayout={onLayout}
        style={{
          position: 'absolute',
          fontSize: AXIS_FONT_SIZE,
          opacity: 0,
          // https://github.com/expo/expo/issues/1959#issuecomment-780198250
          fontFamily: Settings.getFontObject().fontFamily,
          color: Settings.getGrayColor(theme),
        }}
        key={reloadKey}
      >
        {/* keep this formatting identical to tickFormat */}
        {formatAxis(max_y)}
      </Text>
      {/* the axis text measures alongside the box, the chart waits for both */}
      {layoutData && props.width > 0 && props.height > 0 && (
        <Component
          {...{
            ...layoutData,
            // the size follows the layout, the snapshot only syncs data and axis
            width: props.width,
            height: props.height,
          }}
        />
      )}
    </>
  );
};

const InteractiveRateChart = ({
  width,
  height,
  stats,
  data,
  domain,
  selectionIndex,
  formatAxis,
  formatAxisDate,
  axis_y_width: axis_y_width_rounded,
  axis_font_height: axis_font_height_rounded,
}) => {
  const { theme } = Helper.useTheme();
  const [min_x, max_x] = domain.x;
  // one tick per point at most, a fractional one repeats the date of its neighbor
  const ticks_x = Helper.getTickValues(
    min_x,
    max_x,
    Math.min(TICKS_X, max_x - min_x + 1),
  );
  const ticks_y = Helper.getTickValues(domain.y[0], domain.y[1], TICKS_Y);
  const victory_padding = {
    bottom: AXIS_OFFSET + axis_font_height_rounded,
    left: AXIS_OFFSET + axis_y_width_rounded,
  };
  const overlay_style = {
    position: 'absolute',
    top: Settings.PADDING,
    left: AXIS_OFFSET + axis_y_width_rounded + Settings.PADDING,
    // size required by AnimatedChartView
    width: width - (AXIS_OFFSET + axis_y_width_rounded + Settings.PADDING * 2),
    height:
      height - (AXIS_OFFSET + axis_font_height_rounded + Settings.PADDING * 2),
  };
  const axis_x_style = {
    axis: {
      strokeWidth: 1,
      stroke: Settings.getStrokeColor(theme),
    },
    grid: {
      strokeWidth: 1,
      stroke: Settings.getStrokeColor(theme, true),
      strokeLinecap: 'round',
      strokeDasharray: [2, 2],
    },
    ticks: {
      strokeWidth: 1,
      stroke: Settings.getStrokeColor(theme),
      size: AXIS_TICK_SIZE,
    },
    tickLabels: {
      fontSize: AXIS_FONT_SIZE,
      padding: 0,
      fill: Settings.getGrayColor(theme),
      // https://github.com/expo/expo/issues/1959#issuecomment-780198250
      fontFamily: Settings.getFontObject().fontFamily,
    },
  };
  const axis_y_style = {
    axis: {
      strokeWidth: 0,
      stroke: Settings.getStrokeColor(theme),
    },
    grid: {
      strokeWidth: 1,
      stroke: Settings.getStrokeColor(theme, true),
      strokeLinecap: 'round',
    },
    ticks: {
      strokeWidth: 1,
      stroke: Settings.getStrokeColor(theme),
      size: 0,
    },
    tickLabels: {
      fontSize: AXIS_FONT_SIZE,
      padding: 0,
      fill: Settings.getGrayColor(theme),
      // https://github.com/expo/expo/issues/1959#issuecomment-780198250
      fontFamily: Settings.getFontObject().fontFamily,
    },
  };
  const color = stats[stats.length - 1].change_color;
  const area_style = {
    data: {
      stroke: color,
      strokeWidth: Settings.CHART_STROKE_WIDTH,
      strokeLinecap: 'round',
      fill: color,
      fillOpacity: 0.15,
    },
  };
  return (
    <>
      <View style={{ pointerEvents: 'none' }}>
        <VictoryChart
          width={width}
          height={height}
          singleQuadrantDomainPadding={false}
          domainPadding={Settings.PADDING}
          padding={victory_padding}
          domain={domain}
          animate={false}
        >
          <VictoryAxis
            // on the plot bottom, the area ends there on any font height
            offsetY={victory_padding.bottom}
            tickValues={ticks_x}
            tickFormat={formatAxisDate}
            tickLabelComponent={<VictoryLabel dy={AXIS_LABEL_PADDING} />}
            fixLabelOverlap
            style={axis_x_style}
          />
          <VictoryAxis
            dependentAxis
            tickValues={ticks_y}
            tickFormat={formatAxis}
            tickLabelComponent={
              <VictoryLabel x={axis_y_width_rounded} dx={1} textAnchor="end" />
            }
            style={axis_y_style}
          />
          {/* app watermark */}
          <VictoryLabel
            text={Settings.APP_COPYRIGHT}
            // exclude cursor width (half) and the last axis width
            x={width - Settings.PADDING - 10 / 2 - 1}
            y={
              height -
              (AXIS_OFFSET + axis_font_height_rounded + Settings.PADDING)
            }
            textAnchor="end"
            verticalAnchor="middle"
            backgroundPadding={{
              top: Settings.SMALL_PADDING,
              bottom: Settings.SMALL_PADDING,
              left: Settings.SMALL_PADDING * 2 + 2,
              right: Settings.SMALL_PADDING,
            }}
            backgroundStyle={{
              fill: Settings.getContentColor(theme),
            }}
            // adjustments for background padding
            dx={-Settings.SMALL_PADDING}
            dy={-Settings.SMALL_PADDING}
            style={{
              fontSize: AXIS_FONT_SIZE,
              fill: Settings.getStrokeColor(theme),
              // https://github.com/expo/expo/issues/1959#issuecomment-780198250
              fontFamily: Settings.getFontObject().fontFamily,
            }}
          />
          <VictoryArea
            data={data}
            interpolation="monotoneX"
            style={area_style}
          />
        </VictoryChart>
      </View>
      <View style={overlay_style}>
        <AnimatedChartView
          {...{
            data,
            domain,
            color,
            selectionIndex,
            width: overlay_style.width,
            height: overlay_style.height,
          }}
        />
      </View>
    </>
  );
};

const InteractiveRateChartView = withAxisDimension(InteractiveRateChart);

const VictoryRateChartView = ({
  stats,
  formatValue,
  getColorChange,
  formatDate,
  formatChange,
  formatAxis,
}) => {
  const data = React.useMemo(
    () =>
      stats.map((datum, index) => ({
        x: index,
        y: AmbitoDolar.getRateValue(datum),
        // prevent rendering issues when values are close to 0
        y0: -Settings.PADDING * 2,
      })),
    [stats],
  );
  const sell_rates = data.map(({ y }) => y);
  const min_y = Math.min(...sell_rates);
  const max_y = Math.max(...sell_rates);
  const domain = React.useMemo(
    () => ({
      x: [0, data.length - 1],
      y: min_y === max_y ? [min_y - 0.1, max_y + 0.1] : [min_y, max_y],
    }),
    [data.length, min_y, max_y],
  );
  // add formatted data to stats (required by worklets)
  const { theme } = Helper.useTheme();
  const new_stats = React.useMemo(
    () =>
      closeOnPrevious(stats).map((stat) => {
        const change = formatChange(stat);
        return {
          timestamp: formatDate(stat[0], 'chart'),
          value: formatValue(stat[1]),
          // ignore when empty
          ...(change !== undefined && {
            change,
            change_color: Helper.getChangeColor(getColorChange(stat), theme),
          }),
        };
      }),
    [stats, theme, formatValue, getColorChange, formatDate, formatChange],
  );
  // only the ticks need the axis date, an animated value can fall outside the series
  const formatAxisDate = (value) => {
    const stat = stats[Math.round(value)];
    return stat && formatDate(stat[0], 'axis');
  };
  const selection_index = useSharedValue(null);
  const { onLayout, width, height } = useLayout();
  return (
    <>
      <RateChartHeaderView
        {...{ stats: new_stats, selectionIndex: selection_index }}
      />
      {/* a single stat has no line to draw, the header alone still tells the value */}
      {stats.length > 1 && (
        <View
          style={{
            flex: 1,
            marginTop: Settings.PADDING,
          }}
          onLayout={onLayout}
        >
          <InteractiveRateChartView
            {...{
              width: Helper.roundToNearestEven(width),
              height: Helper.roundToNearestEven(height),
              stats: new_stats,
              data,
              domain,
              selectionIndex: selection_index,
              formatAxis,
              formatAxisDate,
            }}
          />
        </View>
      )}
    </>
  );
};

export default VictoryRateChartView;
