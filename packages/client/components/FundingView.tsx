import { Text } from 'react-native';

import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

const FundingView = ({ compact }) => {
  const { theme, fonts } = Helper.useTheme();
  return (
    <Text
      style={[
        compact != null ? fonts.subhead : fonts.body,
        {
          color: Settings.getGrayColor(theme),
        },
      ]}
      numberOfLines={1}
    >
      {Helper.removeProtocol(Settings.CAFECITO_URL)}
    </Text>
  );
};

export default FundingView;
