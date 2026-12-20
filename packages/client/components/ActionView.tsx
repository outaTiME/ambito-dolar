import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';
import MaterialIcons from '@react-native-vector-icons/material-icons';
import React from 'react';
import { View, ActivityIndicator } from 'react-native';

import { ModalContext } from '@/components/withContainer';
import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

const ActionView = ({
  community = false,
  iconName,
  loading,
  color,
  style,
}: any) => {
  const { theme } = Helper.useTheme();
  const isModal = React.useContext(ModalContext);
  const Icon = community === true ? MaterialCommunityIcons : MaterialIcons;
  color = color ?? Settings.getStrokeColor(theme, false, isModal);
  return (
    <View
      style={[
        {
          marginLeft: Settings.PADDING,
          height: Settings.ICON_SIZE,
          width: Settings.ICON_SIZE,
          justifyContent: 'center',
          alignItems: 'center',
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator animating color={color} size="small" />
      ) : (
        <Icon name={iconName} size={Settings.ICON_SIZE} color={color} />
      )}
    </View>
  );
};

export default ActionView;
