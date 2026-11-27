import { View, Text } from 'react-native';

import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

const MessageView = ({ style, message }) => {
  const { fonts } = Helper.useTheme();
  return (
    <View
      style={[
        {
          marginHorizontal: Settings.CONTENT_MARGIN,
          padding: Settings.PADDING,
        },
        style,
      ]}
    >
      <Text
        style={[
          fonts.body,
          {
            textAlign: 'center',
          },
        ]}
      >
        {message}
      </Text>
    </View>
  );
};

export default MessageView;
