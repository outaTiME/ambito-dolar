import MaterialIcons from '@react-native-vector-icons/material-icons';
import { HeaderButton } from 'expo-router/react-navigation';
import { Text } from 'react-native';

import I18n from '@/config/I18n';
import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';
import { goBack } from '@/utilities/Navigation';

const ButtonBase = ({ onPress, label, children }) => {
  const { theme } = Helper.useTheme();
  return (
    <HeaderButton
      accessibilityLabel={label}
      onPress={onPress}
      pressColor={Settings.getRippleColor(theme)}
      style={{
        // prevents ripple cutoff on android
        padding: 8,
      }}
    >
      {children}
    </HeaderButton>
  );
};

const IconButton = ({ iconName, label, onPress }) => {
  const { theme } = Helper.useTheme();
  return (
    <ButtonBase label={label} onPress={onPress}>
      <MaterialIcons
        name={iconName}
        size={Settings.ICON_SIZE}
        color={Settings.getForegroundColor(theme)}
      />
    </ButtonBase>
  );
};

const TextButton = ({ title, onPress }) => {
  const { theme, fonts } = Helper.useTheme();
  return (
    <ButtonBase label={title} onPress={onPress}>
      <Text
        style={{
          ...fonts.body,
          color: Settings.getForegroundColor(theme),
        }}
      >
        {title}
      </Text>
    </ButtonBase>
  );
};

// non-Liquid-Glass platforms (legacy iOS + Android) get custom back button matching headerRight
export const customHeaderBackOptions = Settings.IS_LIQUID_GLASS
  ? {}
  : {
      headerBackVisible: false,
      headerLeft: ({ canGoBack }) =>
        canGoBack ? (
          <IconButton
            iconName="arrow-back"
            label={I18n.t('back')}
            onPress={goBack}
          />
        ) : null,
    };

export default {
  Icon: IconButton,
  Text: TextButton,
};
