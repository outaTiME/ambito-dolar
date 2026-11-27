import { TapGestureHandler, State } from 'react-native-gesture-handler';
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
  return (
    <TapGestureHandler
      maxDurationMs={99999999}
      shouldCancelWhenOutside
      onHandlerStateChange={({ nativeEvent: { state, x } }) => {
        if (state === State.BEGAN) {
          scale.set(withSpring(ACTIVE_SCALE, SPRING_CONFIG));
        } else if (state === State.END) {
          // the press lands right away, the scale settles a beat later
          scale.set(withDelay(50, withSpring(1, SPRING_CONFIG)));
          onPress(x);
        } else if (state !== State.ACTIVE) {
          scale.set(withSpring(1, SPRING_CONFIG));
        }
      }}
    >
      <Animated.View style={style}>{children}</Animated.View>
    </TapGestureHandler>
  );
};

export default Bounceable;
