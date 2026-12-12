import { GestureDetector, useTapGesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withSpring,
} from 'react-native-reanimated';

const ACTIVE_SCALE = 0.95;
const SPRING_CONFIG = { damping: 10, mass: 1, stiffness: 300 };

const Bounceable = ({ children, onPress }) => {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));
  const gesture = useTapGesture({
    maxDuration: 99999999,
    shouldCancelWhenOutside: true,
    runOnJS: true,
    onBegin: () => {
      scale.set(withSpring(ACTIVE_SCALE, SPRING_CONFIG));
    },
    onFinalize: ({ canceled, x }) => {
      if (canceled) {
        scale.set(withSpring(1, SPRING_CONFIG));
        return;
      }
      // the press lands right away, the scale settles a beat later
      scale.set(withDelay(50, withSpring(1, SPRING_CONFIG)));
      onPress(x);
    },
  });
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={style}>{children}</Animated.View>
    </GestureDetector>
  );
};

export default Bounceable;
