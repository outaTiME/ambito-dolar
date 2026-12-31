import { router } from 'expo-router';

// set while the donation modal is mounted, a link, push tap or quick action must not dismiss it
export const donationModal = { open: false };

// the detail type mounted per list, a link redirects only to replace another type
export const openDetails = {};

export const goBack = () => {
  if (router.canGoBack()) {
    router.back();
  }
};

export const goToRatesWithPopToTop = () => {
  if (donationModal.open) {
    return;
  }
  // dismissTo closes a modal over the tabs, navigate would stack a second (tabs)
  // it also pops the rates stack to its list
  router.dismissTo('/rates');
};

export const goToRateDetail = (type) => {
  router.navigate({
    pathname: '/rates/[type]',
    params: { type },
  });
};

export const goToRateRawDetail = (type, rangeIndex) => {
  router.navigate({
    pathname: '/rates/[type]/raw',
    params: {
      type,
      ...(rangeIndex !== undefined && { rangeIndex: String(rangeIndex) }),
    },
  });
};

export const goToMarketRawDetail = (type, rangeIndex) => {
  router.navigate({
    pathname: '/markets/[type]/raw',
    params: {
      type,
      ...(rangeIndex !== undefined && { rangeIndex: String(rangeIndex) }),
    },
  });
};

export const goToMarketDetail = (type) => {
  router.navigate({
    pathname: '/markets/[type]',
    params: { type },
  });
};

// pops to the list before opening the detail, instant opens it with no slide over the old one
export const goToDetailFromLink = (list, type) => {
  router.dismissTo(`/${list}`);
  router.navigate(`/${list}/${type}?instant=1`);
};

export const goToConversion = () => {
  router.navigate('/conversion');
};

export const goToConversionWithFocus = () => {
  if (donationModal.open) {
    return;
  }
  // dismissTo closes a modal over the tabs, navigate would stack a second (tabs)
  router.dismissTo({
    pathname: '/conversion',
    params: {
      focus: String(Date.now()),
    },
  });
};

export const goToNotifications = () => {
  router.navigate('/settings/notifications');
};

// a link with an unknown type pops to the open list instead of stacking a second one
export const dismissToNotifications = () => {
  router.dismissTo('/settings/notifications');
};

export const goToAdvancedNotifications = (type) => {
  router.navigate({
    pathname: '/settings/notifications/[type]',
    params: { type },
  });
};

export const goToAppearance = () => {
  router.navigate('/settings/appearance');
};

export const goToCustomizeRates = () => {
  router.navigate('/settings/customize-rates');
};

export const goToRateOrder = () => {
  router.navigate('/settings/customize-rates/order');
};

export const goToRateOrderModal = () => {
  router.navigate('/customize-rates/order');
};

export const goToStatistics = () => {
  router.navigate('/settings/statistics');
};

export const goToDeveloper = () => {
  router.navigate('/settings/developer');
};

export const goToAbout = () => {
  router.navigate('/settings/about');
};

export const goToCustomizeRatesModal = () => {
  router.navigate('/customize-rates');
};

export const goToCustomizeMarkets = () => {
  router.navigate('/settings/customize-markets');
};

export const goToCustomizeMarketsModal = () => {
  router.navigate('/customize-markets');
};

export const goToDonate = () => {
  router.navigate('/settings/donate');
};

export const goToDonateModal = () => {
  router.navigate('/donate');
};
