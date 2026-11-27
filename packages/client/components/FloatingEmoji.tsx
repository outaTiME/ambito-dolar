import React, { useLayoutEffect } from 'react';
import { Text } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const DISTANCE = 130;
const SIZE = 40;

const FloatingEmoji = ({ emoji, index, left, duration }) => {
  const animation = useSharedValue(0);
  useLayoutEffect(() => {
    animation.set(withTiming(1, { duration, easing: Easing.linear }));
  }, []);
  const animatedStyle = useAnimatedStyle(() => {
    const progress = animation.get() * DISTANCE;
    const rotate =
      interpolate(
        progress,
        [0, DISTANCE / 4, DISTANCE / 3, DISTANCE / 2, DISTANCE],
        [0, -2, 0, 2, 0],
      ) + 'deg';
    const scale = interpolate(
      progress,
      [0, 15, 30, 50, DISTANCE],
      [0, 1.2, 1.1, 1, 0],
    );
    // every other emoji drifts to the other side, every third one further
    const translateX =
      animation.get() *
      SIZE *
      (index % 2 === 0 ? -1 : 1) *
      (index % 3 === 0 ? 3 : 2);
    return {
      transform: [
        { rotate },
        { scale },
        { translateX },
        { translateY: -progress },
      ],
    };
  });
  return (
    <Animated.View style={[{ left, position: 'absolute' }, animatedStyle]}>
      <Text
        style={{
          fontSize: SIZE,
          includeFontPadding: false,
          // solid color for android to avoid translucent text
          color: '#000',
        }}
      >
        {emoji}
      </Text>
    </Animated.View>
  );
};

export default React.memo(FloatingEmoji);
