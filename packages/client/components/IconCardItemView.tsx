import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { Text } from 'react-native';

import CardItemView from '@/components/CardItemView';
import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

const IconCardItemView = ({
  title,
  iconName,
  onAction,
  iconStyle = 'brand',
}: any) => {
  const { theme, fonts } = Helper.useTheme();
  const size = Settings.SOCIAL_ICON_SIZE;
  const color = Settings.getForegroundColor(theme);
  return (
    <CardItemView
      title={
        <>
          <FontAwesome6
            iconStyle={iconStyle}
            name={iconName}
            size={size}
            color={color}
          />
          <Text
            style={[fonts.body, { marginLeft: Settings.PADDING }]}
            numberOfLines={1}
          >
            {title}
          </Text>
        </>
      }
      chevron={false}
      onAction={onAction}
    />
  );
};

export default IconCardItemView;
