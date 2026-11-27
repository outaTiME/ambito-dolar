import { FlashList } from '@shopify/flash-list';
import { Text, View } from 'react-native';

import { Separator } from '@/components/CardView';
import ContentView from '@/components/ContentView';
import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

export const HeaderComponent = ({ title }) => {
  const { theme, fonts } = Helper.useTheme();
  return (
    <ContentView
      contentContainerStyle={{
        padding: Settings.PADDING,
        ...Settings.CONTENT_TOP_SHRINK_STYLE,
        marginBottom: 0,
        marginHorizontal: Settings.CONTENT_MARGIN * 2,
        justifyContent: 'flex-end',
      }}
    >
      <Text
        style={[
          fonts.subhead,
          {
            color: Settings.getGrayColor(theme),
            textTransform: 'uppercase',
          },
        ]}
      >
        {title}
      </Text>
    </ContentView>
  );
};

export const FooterComponent = ({ note }) => {
  const { theme, fonts } = Helper.useTheme();
  return (
    <ContentView
      contentContainerStyle={{
        padding: Settings.PADDING,
        marginTop: 0,
        marginHorizontal: Settings.CONTENT_MARGIN * 2,
      }}
    >
      <Text
        style={[
          fonts.footnote,
          {
            color: Settings.getGrayColor(theme),
          },
        ]}
      >
        {note}
      </Text>
    </ContentView>
  );
};

const FixedFlatList = ({ title, data }) => {
  const { theme } = Helper.useTheme();
  const indicatorStyle = Helper.useIndicatorStyle();
  const lastIndex = data.length - 1;
  const renderItem = ({ item: { component }, index }) => (
    <ContentView
      contentContainerStyle={[
        {
          backgroundColor: Settings.getContentColor(theme),
          marginVertical: 0,
          marginHorizontal: Settings.CONTENT_MARGIN * 2,
        },
        index === 0 && {
          borderTopLeftRadius: Settings.BORDER_RADIUS,
          borderTopRightRadius: Settings.BORDER_RADIUS,
          borderCurve: 'continuous',
        },
        index === lastIndex && {
          borderBottomLeftRadius: Settings.BORDER_RADIUS,
          borderBottomRightRadius: Settings.BORDER_RADIUS,
          borderCurve: 'continuous',
        },
      ]}
    >
      {component}
    </ContentView>
  );
  // its own ContentView, the hairline rounds its pixels apart from the rows
  const separatorComponent = () => (
    <ContentView
      contentContainerStyle={{
        backgroundColor: Settings.getContentColor(theme),
        marginVertical: 0,
        marginHorizontal: Settings.CONTENT_MARGIN * 2,
      }}
    >
      <Separator />
    </ContentView>
  );
  return (
    <FlashList
      contentInsetAdjustmentBehavior="automatic"
      indicatorStyle={indicatorStyle}
      {...{ data }}
      renderItem={renderItem}
      ItemSeparatorComponent={separatorComponent}
      ListHeaderComponent={<HeaderComponent title={title} />}
      ListFooterComponent={
        <View style={{ height: Settings.CONTENT_MARGIN * 2 }} />
      }
      extraData={theme}
    />
  );
};

export default FixedFlatList;
