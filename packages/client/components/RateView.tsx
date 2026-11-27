// @ts-nocheck
import AmbitoDolar from '@ambito-dolar/core';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import React from 'react';
import { View, Text, Platform, useWindowDimensions } from 'react-native';

import CardView from '@/components/CardView';
import MiniRateChartView from '@/components/VictoryMiniRateChartView';
import Settings from '@/config/settings';
import useContentLayout from '@/hooks/useContentLayout';
import Helper from '@/utilities/Helper';

// the height matches the change font
const MINI_CHART_SIZE = { width: 40, height: 15 };
// a module constant keeps the memoized chart from rendering again
const MINI_CHART_STYLE = { marginHorizontal: Settings.SMALL_PADDING * 2 };

const InlineRateView = ({ title, value, onSelected }) => {
  const { theme, fonts } = Helper.useTheme();
  const title_font = fonts.title;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          marginRight: Settings.PADDING / 2,
        }}
      >
        <Text style={[title_font, { flexShrink: 1 }]} numberOfLines={1}>
          {title}
        </Text>
        {onSelected && (
          <MaterialIcons
            name="chevron-right"
            size={20}
            color={Settings.getStrokeColor(theme)}
            style={{
              marginLeft: Settings.PADDING / 2,
              height: 20, // same as title_font
            }}
          />
        )}
      </View>
      <Text style={title_font} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
};

const InlineRateDetailView = ({
  timestamp,
  change,
  stats,
  color,
  large,
  compact,
  smallPadding,
}) => {
  const { theme, fonts } = Helper.useTheme();
  const contentWidth = useContentLayout();
  // a font size change re-renders the card
  const { fontScale } = useWindowDimensions();
  if (large) {
    return (
      <>
        <View
          style={[
            {
              flexDirection: 'row',
              alignItems: 'center',
              marginTop:
                Settings.SMALL_PADDING *
                (compact != null || smallPadding ? 1 : 2),
            },
          ]}
        >
          <Text
            style={[
              fonts.callout,
              {
                color: Settings.getGrayColor(theme),
                flex: 1,
              },
            ]}
            numberOfLines={1}
          >
            {timestamp}
          </Text>
          <Text
            style={[
              fonts.callout,
              {
                color,
              },
            ]}
            numberOfLines={1}
          >
            {change}
          </Text>
        </View>
        {/* chart wrapper extends past card padding so the chart drawing area
            reaches the card edges (compensates the card containerStyle.padding) */}
        <View
          style={{
            flex: 1,
            margin: -Settings.PADDING * (compact != null ? 0.9 : 1),
            marginTop: 0,
          }}
        >
          {stats.length > 1 && (
            <MiniRateChartView
              {...{
                stats,
                color,
                borderless: true,
              }}
            />
          )}
        </View>
      </>
    );
  }
  const changeWidth = Helper.roundToNearestEven(
    140 * Math.min(fontScale, Settings.MAX_FONT_SIZE_MULTIPLIER),
  );
  // a single stat draws no line
  const showMiniRateChart =
    stats.length > 1 &&
    changeWidth + Settings.CONTENT_MARGIN * 2 + Settings.PADDING <=
      Helper.roundToNearestEven(contentWidth / 2);
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Settings.SMALL_PADDING,
      }}
    >
      <Text
        style={[
          fonts.subhead,
          {
            flex: 1,
            color: Settings.getGrayColor(theme),
          },
        ]}
        numberOfLines={1}
      >
        {timestamp}
      </Text>
      {showMiniRateChart && (
        <MiniRateChartView
          {...{ stats, color }}
          size={MINI_CHART_SIZE}
          style={MINI_CHART_STYLE}
        />
      )}
      <Text
        style={[
          fonts.subhead,
          {
            ...(showMiniRateChart && {
              width: changeWidth,
            }),
            textAlign: 'right',
            color,
          },
        ]}
        ellipsizeMode="middle"
        numberOfLines={1}
      >
        {change}
      </Text>
    </View>
  );
};

// a leaf, the tick refreshes the relative time without re-rendering the card
const RelativeTimestamp = ({ timestamp, formatDate }) => {
  // formatDate reads the clock, the compiler would keep the first text
  'use no memo';
  Helper.useNow();
  return formatDate(timestamp, 'relative');
};

const RateView = ({
  type,
  stats,
  onSelected,
  large = false,
  compact = null,
  smallPadding = false,
  relativeDates = false,
  // markets bring their own title, the formats and color sense come from the kind
  title = AmbitoDolar.getRateTitle(type),
  formatValue,
  formatChange,
  getColorChange,
  formatDate,
}) => {
  const { theme } = Helper.useTheme();
  const [timestamp, value] = stats[stats.length - 1];
  const color = Helper.getChangeColor(
    getColorChange(stats[stats.length - 1]),
    theme,
  );
  const value_fmt = formatValue(value);
  const timestamp_fmt = relativeDates ? (
    <RelativeTimestamp {...{ timestamp, formatDate }} />
  ) : (
    formatDate(timestamp, 'card')
  );
  const change_fmt = formatChange(stats[stats.length - 1]);
  const onPress = React.useCallback(() => onSelected(type), [onSelected, type]);
  return (
    <CardView
      style={
        Platform.OS === 'web' && {
          flex: 1,
          // same as marginHorizontal from title
          margin: Settings.CONTENT_MARGIN * (compact ?? 1.5),
        }
      }
      {...(onSelected && { onPress })}
      {...(Platform.OS === 'web' && {
        containerStyle: {
          padding: Settings.CARD_PADDING + Settings.SMALL_PADDING,
        },
      })}
    >
      <>
        <InlineRateView
          {...{
            title,
            value: value_fmt,
            onSelected,
          }}
        />
        <InlineRateDetailView
          {...{
            timestamp: timestamp_fmt,
            change: change_fmt,
            stats,
            color,
            large,
            compact,
            smallPadding,
          }}
        />
      </>
    </CardView>
  );
};

export default React.memo(RateView);
