import React from 'react';
import { Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ContentView from '@/components/ContentView';
import { ModalContext } from '@/components/withContainer';
import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

const FixedScrollView = ({ children, ...extra }) => {
  const isModal = React.useContext(ModalContext);
  const insets = useSafeAreaInsets();
  const indicatorStyle = Helper.useIndicatorStyle();
  // android native stack modal scrolls under the transparent nav bar, pad it
  const isAndroidModal = Platform.OS === 'android' && isModal;
  return (
    <ScrollView
      indicatorStyle={indicatorStyle}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={isAndroidModal && { paddingBottom: insets.bottom }}
      {...extra}
    >
      <ContentView contentContainerStyle={Settings.CONTENT_TOP_SHRINK_STYLE}>
        {children}
      </ContentView>
    </ScrollView>
  );
};

export default FixedScrollView;
