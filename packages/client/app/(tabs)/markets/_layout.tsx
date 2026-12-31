import AmbitoDolar from '@ambito-dolar/core';
import { Stack } from 'expo-router';

import { customHeaderBackOptions } from '@/components/HeaderButton';
import I18n from '@/config/I18n';
import Helper from '@/utilities/Helper';

export const unstable_settings = {
  anchor: 'index',
};

export default function MarketsStackLayout() {
  const { theme, fonts } = Helper.useTheme();
  return (
    <Stack
      screenOptions={{
        ...Helper.getStackScreenOptions({ theme, fonts }),
        ...customHeaderBackOptions,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: I18n.t('markets'),
        }}
      />
      <Stack.Screen
        name="[type]"
        options={({ route }) => ({
          title: (route as any)?.params?.type
            ? AmbitoDolar.getMarketTitle((route as any).params.type)
            : I18n.t('detail'),
          // set by goToDetailFromLink, left out otherwise, the router sets its own on a tab change
          ...((route as any)?.params?.instant && { animation: 'none' }),
        })}
      />
      <Stack.Screen
        name="[type]/raw"
        options={{
          title: I18n.t('detail'),
        }}
      />
    </Stack>
  );
}
