import React from 'react';
import { Text } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';

import CardItemView from '@/components/CardItemView';
import CardView from '@/components/CardView';
import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

const TextCardView = ({ text, onLongPress }: any) => {
  const { theme, fonts } = Helper.useTheme();
  const gesture = React.useMemo(
    () =>
      onLongPress &&
      Gesture.LongPress()
        .minDuration(1500)
        .runOnJS(true)
        .onStart(() => onLongPress()),
    [onLongPress],
  );
  const textComponent = (
    <Text
      style={[
        fonts.subhead,
        {
          color: Settings.getGrayColor(theme),
          textAlign: 'center',
          padding: Settings.PADDING / 2,
          margin: -(Settings.PADDING / 2),
          paddingVertical: Settings.PADDING / 2 - 5 / 2,
          marginVertical: -(Settings.PADDING / 2 - 5 / 2),
        },
      ]}
      suppressHighlighting
    >
      {text}
    </Text>
  );
  const content = gesture ? (
    <GestureDetector gesture={gesture}>{textComponent}</GestureDetector>
  ) : (
    textComponent
  );
  return (
    <CardView plain transparent>
      <CardItemView
        title={content}
        titleContainerStyle={{ justifyContent: 'center' }}
      />
    </CardView>
  );
};

export default TextCardView;
