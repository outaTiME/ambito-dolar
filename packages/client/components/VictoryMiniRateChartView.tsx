import AmbitoDolar from '@ambito-dolar/core';
import { useLayout } from '@react-native-community/hooks';
import React from 'react';
import { Platform, View } from 'react-native';
import Svg, { G } from 'react-native-svg';
import { VictoryGroup, VictoryArea } from 'victory-native';

import Settings from '@/config/settings';

const VictoryMiniRateChartView = ({
  width,
  height,
  stats,
  color,
  borderless,
  style,
}: any) => {
  const data = stats.map((datum, index) => ({
    x: index,
    y: AmbitoDolar.getRateValue(datum),
    // prevent rendering issues when values are close to 0
    y0: -Settings.PADDING * 2,
  }));
  const sell_rates = data.map(({ y }) => y);
  const min_y = Math.min(...sell_rates);
  const max_y = Math.max(...sell_rates);
  const domain = {
    x: [0, data.length - 1],
    y: min_y === max_y ? [min_y - 0.1, max_y + 0.1] : [min_y, max_y],
  };
  const area_style = {
    data: {
      stroke: color,
      strokeWidth: Settings.CHART_STROKE_WIDTH,
      strokeLinecap: 'round',
      fill: color,
      fillOpacity: 0.15,
    },
  };
  const chart = (
    <VictoryGroup
      standalone={Platform.OS === 'web'}
      width={width}
      height={height}
      singleQuadrantDomainPadding={false}
      domainPadding={{
        x: Settings.CHART_STROKE_WIDTH,
        y:
          borderless === true
            ? // matches the web card containerStyle padding
              Settings.CARD_PADDING + Settings.SMALL_PADDING
            : Settings.CHART_STROKE_WIDTH,
      }}
      padding={borderless === true ? -Settings.CHART_STROKE_WIDTH : 0}
      domain={domain as any}
      animate={false}
    >
      <VictoryArea
        data={data}
        interpolation="monotoneX"
        style={area_style}
        // the svg already clips to its box, the default clip container adds four nodes per row
        {...(Platform.OS !== 'web' && { groupComponent: <G /> })}
      />
    </VictoryGroup>
  );
  // a bare svg on native, the victory container adds a touch responder and a portal per row
  // the web keeps it, react-native-svg draws the line edges rougher there
  return Platform.OS === 'web' ? (
    chart
  ) : (
    <Svg {...{ width, height, style }}>{chart}</Svg>
  );
};

// a known size draws right away, otherwise the chart waits for its box
const MiniRateChart = ({ stats, color, borderless, size, style }: any) => {
  const { onLayout, width, height } = useLayout();
  if (size) {
    return (
      <VictoryMiniRateChartView
        {...size}
        {...{ stats, color, borderless, style }}
      />
    );
  }
  const hasLayout = width && height;
  return (
    <View style={{ flex: 1 }} {...(!hasLayout && { onLayout })}>
      {hasLayout ? (
        <VictoryMiniRateChartView
          {...{
            width,
            height,
            stats,
            color,
            borderless,
          }}
        />
      ) : null}
    </View>
  );
};

export default React.memo(MiniRateChart);
