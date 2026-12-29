import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import { Touchable } from 'react-native-gesture-handler';

import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

const ButtonText = ({ title, colorScheme, loading }) => {
  const { theme, fonts } = Helper.useTheme(colorScheme);
  return (
    <View
      style={{
        paddingVertical: Settings.PADDING / 2,
        paddingHorizontal: Settings.PADDING,
        justifyContent: 'center',
      }}
    >
      <Text
        style={[
          fonts.subhead,
          {
            textAlign: 'center',
            textTransform: 'uppercase',
          },
          loading && {
            opacity: 0,
          },
        ]}
      >
        {title}
      </Text>
      {loading && (
        <ActivityIndicator
          animating
          color={Settings.getForegroundColor(theme)}
          size="small"
          style={{ position: 'absolute', alignSelf: 'center' }}
        />
      )}
    </View>
  );
};

const ActionButton = ({
  title,
  handleOnPress,
  borderless,
  style,
  alternativeBackground,
  colorScheme,
  loading = false,
}) => {
  const { theme } = Helper.useTheme(colorScheme);
  if (borderless) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={handleOnPress}
        disabled={loading}
        style={({ pressed }) => [
          { alignSelf: 'center', opacity: pressed ? 0.5 : 1 },
          style,
        ]}
      >
        <ButtonText {...{ title, colorScheme, loading }} />
      </Pressable>
    );
  }
  return (
    <View
      style={[
        {
          alignSelf: 'center',
          borderRadius: Settings.BORDER_RADIUS,
          borderCurve: 'continuous',
          borderWidth: Settings.BORDER_WIDTH,
          borderColor: Settings.getStrokeColor(theme),
          backgroundColor: Settings.getContentColor(
            theme,
            alternativeBackground,
          ),
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <Touchable
        accessible
        accessibilityRole="button"
        accessibilityState={{ disabled: loading }}
        onPress={handleOnPress}
        {...Settings.getPressFeedback(theme)}
        // on the light gray fill the soft underlay barely shows, the stroke color does
        {...(alternativeBackground &&
          theme === 'light' && {
            underlayColor: Settings.getStrokeColor(theme),
          })}
        disabled={loading}
      >
        <ButtonText {...{ title, colorScheme, loading }} />
      </Touchable>
    </View>
  );
};

export default ActionButton;
