// @ts-nocheck
import { compose } from '@reduxjs/toolkit';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import * as MailComposer from 'expo-mail-composer';
import React from 'react';
import { Linking, Share } from 'react-native';
import { useSelector, shallowEqual, useDispatch } from 'react-redux';

import * as actions from '@/actions';
import CardItemView from '@/components/CardItemView';
import CardView from '@/components/CardView';
import FixedScrollView from '@/components/FixedScrollView';
import TextCardView from '@/components/TextCardView';
import withContainer from '@/components/withContainer';
import I18n from '@/config/I18n';
import Settings from '@/config/settings';
import { useDonationProducts } from '@/hooks/useDonationProducts';
import {
  purchaseDonation,
  showGenericErrorAlert,
} from '@/hooks/useDonationPurchase';
import DateUtils from '@/utilities/Date';
import { formatProductPrice } from '@/utilities/Donation';
import Helper from '@/utilities/Helper';
import {
  goToAbout,
  goToAppearance,
  goToCustomizeMarkets,
  goToCustomizeRates,
  goToDeveloper,
  goToDonate,
  goToNotifications,
  goToStatistics,
} from '@/utilities/Navigation';

// a leaf, the tick and a rates update refresh the time without re-rendering the screen
const GeneralNote = () => {
  // calendar() reads the clock, the compiler would keep the first text
  'use no memo';
  const updatedAt = useSelector(({ rates }) => rates.updated_at);
  Helper.useNow();
  return I18n.t('opts_general_note', {
    lastUpdate: DateUtils.get(updatedAt).calendar(),
  });
};

const SettingsScreen = () => {
  const { pushToken, appearance, showUpdateToast, installationId } =
    useSelector(
      ({
        application: {
          push_token: pushToken,
          appearance,
          show_update_toast: showUpdateToast,
          installation_id: installationId,
        },
      }) => ({
        pushToken,
        appearance,
        showUpdateToast,
        installationId,
      }),
      shallowEqual,
    );
  const relativeDates = useSelector(
    (state: any) => state.application.use_relative_dates ?? true,
  );
  const onPressContact = React.useCallback(() => {
    MailComposer.composeAsync({
      recipients: [`soporte@${Settings.APP_DOMAIN}`],
      subject: `${Settings.APP_NAME} ${Settings.APP_VERSION}`,
      body: [
        '',
        '',
        '—',
        '',
        `${I18n.t('installation_id')}: ${installationId}`,
      ].join('\r\n'),
    }).catch(console.warn);
  }, [installationId]);
  const onPressReview = React.useCallback(() => {
    Linking.openURL(Settings.APP_REVIEW_URI).catch(console.warn);
  }, []);
  const onPressShare = React.useCallback(() => {
    Share.share({
      message: I18n.t('share_message', {
        appName: Settings.APP_NAME,
        websiteUrl: Settings.WEBSITE_URL,
      }),
    }).catch(console.warn);
  }, []);
  const [contactAvailable] = Helper.useSharedState('contactAvailable', false);
  const [storeAvailable] = Helper.useSharedState('storeAvailable', false);
  const marketsEnabled = Helper.useMarketsEnabled();
  const dispatch = useDispatch();
  const [purchasesConfigured] = Helper.useSharedState(
    'purchasesConfigured',
    false,
  );
  const { products: donationProducts, ensureProducts } = useDonationProducts();
  const [purchaseLoading, setPurchaseLoading] = React.useState(false);
  const purchaseLoadingRef = React.useRef(false);
  const onPressDonate = React.useCallback(() => {
    if (purchaseLoadingRef.current) {
      return;
    }
    purchaseLoadingRef.current = true;
    setPurchaseLoading(true);
    // a promise finally, the compiler skips a component holding try finally
    ensureProducts()
      .then((items) => {
        if (!items.length) {
          showGenericErrorAlert();
          return;
        }
        if (items.length > 1) {
          goToDonate();
          return;
        }
        return purchaseDonation(items[0]).then((donated) => {
          if (donated) {
            dispatch(actions.registerApplicationDonation());
          }
        });
      })
      .finally(() => {
        purchaseLoadingRef.current = false;
        setPurchaseLoading(false);
      });
  }, [ensureProducts, dispatch]);
  const handleIdentifierInteraction = React.useCallback(
    () =>
      Clipboard.setStringAsync(
        [installationId].concat(pushToken ?? []).join(),
      ).then((status) => {
        if (status === true) {
          return Haptics.notificationAsync();
        }
      }),
    [installationId, pushToken],
  );
  return (
    <FixedScrollView>
      <CardView title={I18n.t('opts_general')} note={<GeneralNote />} plain>
        <CardItemView
          title={I18n.t('notifications')}
          onAction={() => {
            goToNotifications();
          }}
        />
        <CardItemView
          title={I18n.t('appearance')}
          value={Helper.getAppearanceString(appearance)}
          onAction={() => {
            goToAppearance();
          }}
        />
        <CardItemView
          title={I18n.t('customize_rates')}
          onAction={() => {
            goToCustomizeRates();
          }}
        />
        {marketsEnabled && (
          <CardItemView
            title={I18n.t('markets')}
            onAction={() => {
              goToCustomizeMarkets();
            }}
          />
        )}
        <CardItemView
          title={I18n.t('show_toast')}
          value={showUpdateToast}
          onValueChange={(value) => {
            dispatch(actions.showUpdateToast(value));
          }}
        />
        <CardItemView
          title={I18n.t('relative_dates')}
          value={relativeDates}
          onValueChange={(value) => {
            dispatch(actions.changeRelativeDates(value));
          }}
        />
      </CardView>
      <CardView plain>
        <CardItemView
          title={I18n.t('statistics')}
          onAction={() => {
            goToStatistics();
          }}
        />
        {(__DEV__ || Settings.UNATTENDED) && (
          <CardItemView
            title={I18n.t('developer')}
            onAction={() => {
              goToDeveloper();
            }}
          />
        )}
      </CardView>
      <CardView
        title={I18n.t('opts_support')}
        plain
        note={I18n.t('opts_support_note')}
      >
        {/* an unattended build lists its mock products even with no store key */}
        {(purchasesConfigured || Settings.UNATTENDED) && (
          <CardItemView
            title={I18n.t('donate')}
            chevron={donationProducts.length !== 1}
            onAction={onPressDonate}
            loading={purchaseLoading}
            value={
              donationProducts.length === 1 &&
              formatProductPrice(donationProducts[0])
            }
          />
        )}
        {contactAvailable && (
          <CardItemView
            title={I18n.t('send_app_feedback')}
            chevron={false}
            onAction={onPressContact}
          />
        )}
        {storeAvailable && (
          <CardItemView
            title={I18n.t('leave_app_review')}
            chevron={false}
            onAction={onPressReview}
          />
        )}
        <CardItemView
          title={I18n.t('share')}
          chevron={false}
          onAction={onPressShare}
        />
      </CardView>
      <CardView plain>
        <CardItemView
          title={I18n.t('about')}
          onAction={() => {
            goToAbout();
          }}
        />
      </CardView>
      {installationId && (
        <TextCardView
          text={`${I18n.t('installation_id')}: ${installationId}`}
          onLongPress={handleIdentifierInteraction}
        />
      )}
    </FixedScrollView>
  );
};

export default compose(withContainer)(SettingsScreen);
