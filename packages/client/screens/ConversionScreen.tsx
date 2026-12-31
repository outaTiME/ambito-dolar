// @ts-nocheck
import AmbitoDolar from '@ambito-dolar/core';
import { useLocalSearchParams, useScrollToTop } from 'expo-router';
import React from 'react';
import {
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  TextInput,
  TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';
import { useDispatch } from 'react-redux';

import * as actions from '@/actions';
import CardItemView from '@/components/CardItemView';
import CardView from '@/components/CardView';
import ContentView from '@/components/ContentView';
import EmptyRatesView from '@/components/EmptyRatesView';
import SegmentedControlTab from '@/components/SegmentedControl';
import withContainer from '@/components/withContainer';
import I18n from '@/config/I18n';
import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

const CURRENCY_TYPES = [I18n.t('currency'), I18n.t('peso')];
const CONVERSION_TYPES = [I18n.t('buy'), I18n.t('average'), I18n.t('sell')];

const DEFAULT_NUMBER = 1;

const CONTAINER_STYLE = { flexGrow: 1 };

const getValueFromType = (rate, typeIndex) => {
  const value = rate[1];
  const buy = Array.isArray(value) ? value[0] : value;
  const sell = Array.isArray(value) ? value[1] : value;
  if (typeIndex === 0) {
    return buy;
  } else if (typeIndex === 1) {
    return (buy + sell) / 2;
  }
  return sell;
};

// each quick action sends a newer timestamp, the router can bring back an older one
// module scope, a time zone change remounts the screen with the same request
let focusedRequest = 0;

const ConversionScreen = ({ backgroundColor }) => {
  const rates = Helper.useRates(true);
  const rateTypes = Object.keys(rates || {});
  const params = useLocalSearchParams();
  const { theme, fonts } = Helper.useTheme();
  const indicatorStyle = Helper.useIndicatorStyle();
  const [numberValue, setNumberValue] = React.useState(DEFAULT_NUMBER);
  const [inputText, setInputText] = React.useState(
    Helper.formatFloatingPointNumber(DEFAULT_NUMBER),
  );
  const [currencyIndex, setCurrencyIndex] = React.useState(0);
  const [typeIndex, setTypeIndex] = React.useState(1);
  const inputTextRef = React.useRef();
  const scrollViewRef = React.useRef();
  // the native repeated tab tap only looks down first children, here the amount comes before the list
  useScrollToTop(scrollViewRef);
  const onTextInputFocus = () => {
    setInputText('');
  };
  const dispatch = useDispatch();
  const onTextInputBlur = () => {
    let number = AmbitoDolar.getNumber(inputText);
    if (!number) {
      number = numberValue;
    } else {
      dispatch(actions.registerApplicationConversion());
    }
    setNumberValue(number);
    setInputText(Helper.formatFloatingPointNumber(number));
  };
  const onTextInputChangeText = (text) => {
    const formatted = Helper.formatFloatingPointNumber(text);
    setInputText((prev) => (prev === formatted ? prev : formatted));
  };
  const dismissKeyboard = () => {
    inputTextRef.current?.blur();
  };
  // android back hides the keyboard and keeps the focus, onEndEditing needs the blur
  React.useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    const subscription = Keyboard.addListener('keyboardDidHide', () => {
      inputTextRef.current?.blur();
    });
    return () => subscription.remove();
  }, []);
  const handleCurrencyTypeChange = (index) => {
    dismissKeyboard();
    setCurrencyIndex(index);
  };
  const handleConversionTypeChange = (index) => {
    dismissKeyboard();
    setTypeIndex(index);
  };
  const titleStyle = { color: Settings.getGrayColor(theme) };
  const getItemView = (type) => {
    const stats = rates[type].stats;
    const rate = stats[stats.length - 1];
    const rate_value = getValueFromType(rate, typeIndex);
    return (
      <CardItemView
        key={type}
        containerStyle={CONTAINER_STYLE}
        title={AmbitoDolar.getRateTitle(type)}
        titleStyle={titleStyle}
        value={AmbitoDolar.formatCurrency(
          currencyIndex === 0
            ? numberValue * rate_value
            : numberValue / rate_value,
          currencyIndex === 1,
          type,
        )}
        valueStyle={fonts.title}
        selectable
      />
    );
  };
  const focusRequest = Number(params?.focus) || 0;
  React.useEffect(() => {
    if (focusRequest <= focusedRequest) {
      return;
    }
    // android skips the keyboard when asked before the window has the focus, 80 to 150 ms after a quick action
    const delay = Platform.OS === 'android' ? 300 : 0;
    const timeoutId = setTimeout(() => {
      focusedRequest = focusRequest;
      inputTextRef.current?.focus();
    }, delay);
    return () => clearTimeout(timeoutId);
  }, [focusRequest]);
  return (
    <SafeAreaView
      // ios needs the transparent header inset, android header is solid
      edges={Platform.OS === 'ios' ? { top: true } : {}}
      style={{ flex: 1, backgroundColor }}
    >
      <TouchableWithoutFeedback onPress={dismissKeyboard} accessible={false}>
        <View>
          <ContentView
            contentContainerStyle={Settings.CONTENT_TOP_SHRINK_STYLE}
          >
            <View
              style={{
                borderRadius: Settings.BORDER_RADIUS,
                borderCurve: 'continuous',
                borderWidth: Settings.BORDER_WIDTH,
                borderColor: Settings.getStrokeColor(theme),
                // same edges as the segmented controls and the cards below
                margin: Settings.CONTENT_MARGIN,
                padding:
                  Settings.PADDING - (34 - 28) / 2 - Settings.BORDER_WIDTH * 2,
                backgroundColor: Settings.getContentColor(theme),
              }}
            >
              <TextInput
                ref={inputTextRef}
                accessibilityLabel={I18n.t('amount')}
                keyboardAppearance={theme}
                value={inputText}
                onFocus={onTextInputFocus}
                onEndEditing={onTextInputBlur}
                onChangeText={onTextInputChangeText}
                style={[
                  fonts.largeTitle,
                  { padding: 0, backgroundColor: 'transparent' },
                ]}
                underlineColorAndroid="transparent"
                returnKeyType="done"
                keyboardType="numeric"
                maxLength={15}
                enablesReturnKeyAutomatically
                autoCorrect={false}
                textAlign="center"
              />
            </View>
            <SegmentedControlTab
              values={CURRENCY_TYPES}
              selectedIndex={currencyIndex}
              onTabPress={handleCurrencyTypeChange}
              showDirectionalArrow
            />
            <SegmentedControlTab
              values={CONVERSION_TYPES}
              selectedIndex={typeIndex}
              onTabPress={handleConversionTypeChange}
            />
          </ContentView>
        </View>
      </TouchableWithoutFeedback>
      <View
        style={{
          height: StyleSheet.hairlineWidth,
          backgroundColor: Settings.getSeparatorColor(theme),
        }}
      />
      {rateTypes.length === 0 ? (
        <EmptyRatesView
          edges={{ bottom: true }}
          backgroundColor={Settings.getContentColor(theme)}
          buttonColor={Settings.getBackgroundColor(theme)}
        />
      ) : (
        <ScrollView
          ref={scrollViewRef}
          indicatorStyle={indicatorStyle}
          contentInsetAdjustmentBehavior="automatic"
          // explicit value disables broken auto-inset calculation for partial-screen ScrollViews
          scrollIndicatorInsets={{ top: 0, bottom: 0.1 }}
          style={{
            flex: 1,
            backgroundColor: Settings.getContentColor(theme),
          }}
          onScrollBeginDrag={dismissKeyboard}
          keyboardShouldPersistTaps="handled"
        >
          <ContentView
            contentContainerStyle={{ marginVertical: -Settings.CONTENT_MARGIN }}
          >
            <CardView plain>
              {rateTypes.map((type) => getItemView(type))}
            </CardView>
          </ContentView>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default withContainer(ConversionScreen);
