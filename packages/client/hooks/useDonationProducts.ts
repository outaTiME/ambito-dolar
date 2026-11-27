// @ts-nocheck
import React from 'react';
import Purchases from 'react-native-purchases';

import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

// module-level state dedupes parallel fetches
let inflight = null;

const fetchProductsOnce = () => {
  if (inflight) {
    return inflight;
  }
  // mock products in dev and unattended builds
  // a simulator has no store billing and an unattended build may have no store key
  if (__DEV__ || Settings.UNATTENDED) {
    return Promise.resolve(
      [
        ['small', 0.99],
        ['medium', 2.99],
        ['large', 4.99],
        ['extra_large', 9.99],
      ].map(([size, price]) => ({
        identifier: `${size}_contribution`,
        price,
        currencyCode: 'USD',
      })),
    );
  }
  // the current offering drives the ladder, so tiers move without a release
  inflight = Purchases.getOfferings()
    .then((offerings) =>
      (offerings?.current?.availablePackages ?? [])
        .map((item) => item.product)
        .sort((a, b) => a.price - b.price),
    )
    .catch(() => [])
    .finally(() => {
      inflight = null;
    });
  return inflight;
};

// shared cache, filled by withAppDonation or by ensureProducts() on tap
export const useDonationProducts = () => {
  const [products, setProducts] = Helper.useSharedState('donationProducts', []);
  const fetchAndCache = React.useCallback(async () => {
    const items = await fetchProductsOnce();
    if (items.length) {
      setProducts(items);
    }
    return items;
  }, [setProducts]);
  const ensureProducts = React.useCallback(
    async () => (products.length ? products : fetchAndCache()),
    [products, fetchAndCache],
  );
  // the offering position scores each tier
  const scoreMap = React.useMemo(
    () => Object.fromEntries(products.map((p, i) => [p.identifier, i + 1])),
    [products],
  );
  return { products, scoreMap, ensureProducts };
};
