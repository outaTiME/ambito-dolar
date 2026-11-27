import FontAwesome6 from '@react-native-vector-icons/fontawesome6';

import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

const ICONS = [
  'x-twitter',
  'telegram',
  'instagram',
  'facebook',
  'reddit-alien',
  'mastodon',
  'bluesky',
  'threads',
  'github',
] as const;

const SocialView = ({ extraSpace = false, compact = null }) => {
  const { theme } = Helper.useTheme();
  // same size as "fonts.body" of FundingView, "fonts.subhead" when compact
  const size = compact != null ? 15 : Settings.SOCIAL_ICON_SIZE;
  return ICONS.map((name, index) => (
    <FontAwesome6
      key={name}
      iconStyle="brand"
      name={name}
      size={size}
      color={Settings.getGrayColor(theme)}
      style={(extraSpace || index < ICONS.length - 1) && { marginRight: size }}
    />
  ));
};

export default SocialView;
