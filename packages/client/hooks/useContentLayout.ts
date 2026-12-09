import {
  useSafeAreaFrame,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

// below the ipad mini in portrait so a rotation never stretches it, the why in adaptive-layout.md
export const MAX_CONTENT_WIDTH = 640;

const useContentLayout = () => {
  // the nearest provider, the window or the tab screen
  const { width } = useSafeAreaFrame();
  const { left, right } = useSafeAreaInsets();
  // ContentView lays the column out natively, the width here drives js decisions only
  return Math.min(width - left - right, MAX_CONTENT_WIDTH);
};

export default useContentLayout;
