import React from 'react';
import { Platform, View, Text, StyleSheet } from 'react-native';
import { Touchable } from 'react-native-gesture-handler';

import { ModalContext } from '@/components/withContainer';
import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

export const Separator = () => {
  const { theme } = Helper.useTheme();
  const isModal = React.useContext(ModalContext);
  return (
    <View
      style={{
        marginLeft: Settings.PADDING,
        height: StyleSheet.hairlineWidth,
        backgroundColor: Settings.getStrokeColor(theme, false, isModal),
      }}
    />
  );
};

// flexGrow required when customization on CardItemView
const GROW = Platform.OS === 'web' ? 'flex' : 'flexGrow';

const CardView = ({
  style,
  containerStyle,
  onPress,
  title,
  note,
  children,
  plain,
  transparent,
}: any) => {
  const { theme, fonts } = Helper.useTheme();
  const isModal = React.useContext(ModalContext);
  // a separator between items, toArray already drops null children
  const row_items = React.Children.toArray(children).map(
    (child, index, array) => [
      child,
      index !== array.length - 1 && <Separator key={`sep-${index}`} />,
    ],
  );
  return (
    <View
      style={[
        {
          margin: Settings.CONTENT_MARGIN,
        },
        style,
      ]}
    >
      {title && (
        <View
          style={{
            padding: Settings.PADDING,
            marginTop: -Settings.CONTENT_MARGIN,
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
        </View>
      )}
      <View
        style={{
          borderRadius: Settings.BORDER_RADIUS,
          borderCurve: 'continuous',
          ...(transparent !== true && {
            backgroundColor: Settings.getContentColor(theme, false, isModal),
          }),
          [GROW]: 1,
          overflow: 'hidden',
        }}
      >
        {onPress ? (
          <Touchable
            accessible
            accessibilityRole="button"
            style={[
              styles.container,
              plain && styles.container_plain,
              containerStyle,
            ]}
            onPress={onPress}
            {...Settings.getPressFeedback(theme, isModal)}
          >
            <>{row_items}</>
          </Touchable>
        ) : (
          <View
            style={[
              styles.container,
              plain && styles.container_plain,
              containerStyle,
            ]}
          >
            {row_items}
          </View>
        )}
      </View>
      {note && (
        <View
          style={{
            padding: Settings.PADDING,
            marginBottom: -Settings.CONTENT_MARGIN,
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
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: Settings.PADDING,
    justifyContent: 'space-around',
  },
  container_plain: {
    padding: 0,
  },
});

export default CardView;
