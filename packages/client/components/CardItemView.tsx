import React from 'react';
import { View, Text, Switch } from 'react-native';
import { Touchable } from 'react-native-gesture-handler';
import Sortable from 'react-native-sortables';

import ActionView from '@/components/ActionView';
import { Separator } from '@/components/CardView';
import Collapsible from '@/components/Collapsible';
import { ModalContext } from '@/components/withContainer';
import I18n from '@/config/I18n';
import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

const CardItemView = ({
  title,
  titleDetail,
  value,
  onValueChange,
  customization = false,
  onAction,
  selectable = false,
  chevron = true,
  check = false,
  draggable,
  loading = false,
  ...extra
}: any) => {
  const { theme, fonts } = Helper.useTheme();
  const isModal = React.useContext(ModalContext);
  // a row with a value handler is a switch row
  const hasSwitch = !!onValueChange;
  const pressable = !hasSwitch && !!onAction && loading === false;
  const CardContainer = pressable ? Touchable : View;
  const addSpacer = (onAction && (chevron || check)) || hasSwitch || !!value;
  return (
    <>
      <CardContainer
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: Settings.PADDING,
          },
          extra.containerStyle,
        ]}
        {...(pressable && {
          accessible: true,
          accessibilityRole: 'button',
          accessibilityState: { selected: check },
          onPress: onAction,
          ...Settings.getPressFeedback(theme, isModal),
        })}
      >
        <>
          {draggable && (
            <Sortable.Handle>
              <ActionView
                community
                iconName="drag-horizontal-variant"
                style={{
                  marginLeft: 0,
                }}
              />
            </Sortable.Handle>
          )}
          <View
            style={[
              {
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: Settings.CARD_PADDING + Settings.SMALL_PADDING,
              },
              draggable && {
                marginLeft: Settings.PADDING,
              },
              extra.titleContainerStyle,
            ]}
          >
            {React.isValidElement(title) ? (
              title
            ) : (
              <View
                style={[
                  addSpacer && {
                    marginRight: Settings.PADDING,
                  },
                  {
                    flexGrow: 1,
                    // a long title truncates instead of pushing what follows it off the row
                    flexShrink: 1,
                  },
                ]}
              >
                <Text style={[fonts.body, extra.titleStyle]} numberOfLines={1}>
                  {title}
                </Text>
                {titleDetail && (
                  <Text
                    style={[
                      fonts.footnote,
                      {
                        color: Settings.getGrayColor(theme),
                      },
                    ]}
                  >
                    {titleDetail}
                  </Text>
                )}
              </View>
            )}
            {!loading &&
              value &&
              (React.isValidElement(value) ? (
                value
              ) : (
                <Text
                  style={[
                    fonts.body,
                    {
                      color: Settings.getGrayColor(theme),
                      textAlign: 'right',
                      flexShrink: 1,
                    },
                    extra.valueStyle,
                  ]}
                  numberOfLines={1}
                  selectable={selectable}
                >
                  {value}
                </Text>
              ))}
          </View>
          {loading && (
            <ActionView loading color={Settings.getForegroundColor(theme)} />
          )}
          {!loading && hasSwitch && (
            <Switch
              // the row title, a screen reader reads a bare switch otherwise
              accessibilityLabel={typeof title === 'string' ? title : undefined}
              value={value === true}
              onValueChange={onValueChange}
              style={{
                // required by iOS 26
                alignSelf: 'center',
              }}
            />
          )}
          {!loading &&
            !hasSwitch &&
            onAction &&
            (chevron || check) &&
            (chevron ? (
              <ActionView iconName="chevron-right" />
            ) : (
              <ActionView
                iconName="check"
                color={Settings.getForegroundColor(theme)}
              />
            ))}
        </>
      </CardContainer>
      {customization === true && (
        <Collapsible collapsed={value !== true}>
          <Separator />
          <Touchable
            accessible
            accessibilityRole="button"
            // the row title too, sibling rows repeat the same button
            accessibilityLabel={`${I18n.t('customize')} ${title}`}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: Settings.PADDING,
            }}
            onPress={onAction}
            {...Settings.getPressFeedback(theme, isModal)}
          >
            <>
              <View
                style={{
                  paddingVertical:
                    Settings.CARD_PADDING + Settings.SMALL_PADDING,
                  marginRight: Settings.PADDING,
                  flexGrow: 1,
                }}
              >
                <Text style={fonts.body} numberOfLines={1}>
                  {I18n.t('customize')}
                </Text>
              </View>
              <ActionView iconName="chevron-right" />
            </>
          </Touchable>
        </Collapsible>
      )}
    </>
  );
};

export default CardItemView;
