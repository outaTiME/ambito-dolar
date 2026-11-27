// @ts-nocheck
import { compose } from '@reduxjs/toolkit';
import React from 'react';
import Purchases from 'react-native-purchases';
import { useSelector, shallowEqual } from 'react-redux';

import CardItemView from '@/components/CardItemView';
import CardView from '@/components/CardView';
import FixedScrollView from '@/components/FixedScrollView';
import withContainer from '@/components/withContainer';
import I18n from '@/config/I18n';
import DateUtils from '@/utilities/Date';
import Helper from '@/utilities/Helper';

// a label key and its value per row, a falsy entry is left out
const statRows = (rows) =>
  rows
    .filter(Boolean)
    .map(([title, value]) => (
      <CardItemView key={title} title={I18n.t(title)} value={value} />
    ));

const StatisticsScreen = () => {
  const [installationTime] = Helper.useSharedState('installationTime');
  const {
    lastReview,
    usages,
    daysUsed,
    conversions,
    downloadedRates,
    downloadedHistoricalRates,
    detailedRates,
  } = useSelector(
    ({
      application: {
        last_review: lastReview,
        usages,
        days_used: daysUsed,
        conversions,
        downloaded_rates: downloadedRates,
        downloaded_historical_rates: downloadedHistoricalRates,
        detailed_rates: detailedRates,
      },
    }) => ({
      lastReview,
      usages,
      daysUsed,
      conversions,
      downloadedRates,
      downloadedHistoricalRates,
      detailedRates,
    }),
    shallowEqual,
  );
  const [transactions, setTransactions] = React.useState([]);
  const lastDonation =
    transactions[transactions.length - 1]?.purchaseDate ?? null;
  const avgDailyOpens = daysUsed > 0 ? usages / daysUsed : 0;
  const applyCustomerInfo = React.useCallback((customerInfo) => {
    setTransactions(customerInfo?.nonSubscriptionTransactions ?? []);
  }, []);
  const [purchasesConfigured] = Helper.useSharedState(
    'purchasesConfigured',
    false,
  );
  React.useEffect(() => {
    if (!purchasesConfigured) {
      return;
    }
    Purchases.getCustomerInfo().then(applyCustomerInfo).catch(console.warn);
    Purchases.addCustomerInfoUpdateListener(applyCustomerInfo);
    return () => Purchases.removeCustomerInfoUpdateListener(applyCustomerInfo);
  }, [purchasesConfigured, applyCustomerInfo]);
  return (
    <FixedScrollView>
      <CardView title={I18n.t('opts_app')} plain>
        {statRows([
          installationTime && [
            'app_installation_time',
            DateUtils.humanize(installationTime),
          ],
          ['app_usages', Helper.formatIntegerNumber(usages)],
          ['app_days_used', Helper.formatIntegerNumber(daysUsed)],
          __DEV__ && [
            'app_avg_daily_opens',
            Helper.formatFloatingPointNumber(avgDailyOpens),
          ],
          ['app_conversions', Helper.formatIntegerNumber(conversions)],
          lastReview && ['app_last_review', DateUtils.humanize(lastReview)],
        ])}
      </CardView>
      <CardView title={I18n.t('opts_data')} plain>
        {statRows([
          ['app_downloaded_rates', Helper.formatIntegerNumber(downloadedRates)],
          ['app_detailed_rates', Helper.formatIntegerNumber(detailedRates)],
          [
            'app_downloaded_historical_rates',
            Helper.formatIntegerNumber(downloadedHistoricalRates),
          ],
        ])}
      </CardView>
      {purchasesConfigured && (
        <CardView title={I18n.t('app_donations')} plain>
          {statRows([
            [
              'app_donations_count',
              Helper.formatIntegerNumber(transactions.length),
            ],
            lastDonation && [
              'app_last_donation',
              DateUtils.humanize(lastDonation),
            ],
          ])}
        </CardView>
      )}
    </FixedScrollView>
  );
};

export default compose(withContainer)(StatisticsScreen);
