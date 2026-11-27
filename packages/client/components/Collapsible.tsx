import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import Settings from '@/config/settings';

// the content keeps its own height off the flow and the box animates over it on the ui thread
// the siblings below follow the box every frame, a nested one moves the outer through its onLayout
const Collapsible = ({
  collapsed,
  children,
}: {
  collapsed: boolean;
  children: React.ReactNode;
}) => {
  // open on mount lays out in the flow once, so the first frame already has its height
  const [inFlow, setInFlow] = React.useState(!collapsed);
  const height = useSharedValue(0);
  const progress = useSharedValue(collapsed ? 0 : 1);
  React.useEffect(() => {
    progress.set(
      withTiming(collapsed ? 0 : 1, {
        duration: Settings.ANIMATION_DURATION,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [collapsed, progress]);
  const animatedStyle = useAnimatedStyle(() => ({
    height: height.get() * progress.get(),
  }));
  return (
    <Animated.View
      style={[
        styles.box,
        { pointerEvents: collapsed ? 'none' : 'auto' },
        !inFlow && animatedStyle,
      ]}
      accessibilityElementsHidden={collapsed}
      importantForAccessibility={collapsed ? 'no-hide-descendants' : 'auto'}
    >
      <View
        style={!inFlow && styles.content}
        onLayout={(event) => {
          height.set(event.nativeEvent.layout.height);
          setInFlow(false);
        }}
      >
        {children}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  box: { overflow: 'hidden' },
  content: { position: 'absolute', top: 0, left: 0, right: 0 },
});

export default Collapsible;
