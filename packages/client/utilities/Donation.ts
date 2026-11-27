import AmbitoDolar from '@ambito-dolar/core';

const MONTH_MS = 30 * 24 * 60 * 60 * 1000;

// distinct usage days before re-show, 15 more per dismiss, capped at 75
export const getCooldownDays = (ignoreCount = 0) =>
  15 * (Math.min(ignoreCount, 4) + 1);

// re-ask cadence tiered by lifetime score
export const getReAskMs = (lifetimeScore = 0) => {
  if (lifetimeScore < 2) {
    return 3 * MONTH_MS;
  }
  if (lifetimeScore < 4) {
    return 6 * MONTH_MS;
  }
  return 12 * MONTH_MS;
};

// sum the offering score of every purchase, a tier no longer offered counts as the lowest
export const computeLifetime = (transactions, scoreMap) =>
  transactions.reduce(
    (sum, tx) => sum + (scoreMap[tx.productIdentifier] ?? 1),
    0,
  );

// the usage day gate, runs before the re-ask so a donor waits for both
export const getDonationCooldown = (daysUsed, ignoreDaysUsed, ignoreCount) => {
  const cooldownDays = getCooldownDays(ignoreCount);
  const elapsedDays = Math.max(0, daysUsed - (ignoreDaysUsed ?? 0));
  return { cooldownDays, elapsedDays, due: elapsedDays >= cooldownDays };
};

// the ask after a donation, someone who never donated is always due
export const getDonationReAsk = (customerInfo, scoreMap) => {
  // server time of the snapshot, a cached one only delays the ask
  const now = Date.parse(customerInfo?.requestDate) || Date.now();
  const transactions = customerInfo?.nonSubscriptionTransactions ?? [];
  const lastPurchaseDate = transactions[transactions.length - 1]?.purchaseDate;
  const lifetimeScore = computeLifetime(transactions, scoreMap);
  const reAskMs = lastPurchaseDate ? getReAskMs(lifetimeScore) : null;
  const due =
    reAskMs === null || now - new Date(lastPurchaseDate).getTime() >= reAskMs;
  return { lastPurchaseDate, lifetimeScore, reAskMs, due };
};

// the currencies the app quotes, by the rate type that picks their symbol
const RATE_TYPES = {
  ARS: null,
  USD: null,
  EUR: AmbitoDolar.EURO_TYPE,
  BRL: AmbitoDolar.REAL_TYPE,
};

// a currency the app quotes takes its notation, any other the store priceString
export const formatProductPrice = (product) => {
  const { price, currencyCode } = product;
  if (currencyCode in RATE_TYPES) {
    // the store float can sit a hair below the price and the app truncates
    return AmbitoDolar.formatCurrency(
      Math.round(price * 100) / 100,
      currencyCode !== 'ARS',
      RATE_TYPES[currencyCode],
    );
  }
  return product.priceString;
};
