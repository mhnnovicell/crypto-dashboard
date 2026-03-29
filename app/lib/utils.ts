// Cache Intl.NumberFormat instances — Rule 7.4
const priceFmtHigh = new Intl.NumberFormat('da-DK', {
  style: 'currency',
  currency: 'DKK',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const priceFmtLow = new Intl.NumberFormat('da-DK', {
  style: 'currency',
  currency: 'DKK',
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
});

const supplyFmt = new Intl.NumberFormat('da-DK');

/**
 * Format a price value with appropriate decimal places.
 */
export function formatPrice(price: number): string {
  return price >= 1 ? priceFmtHigh.format(price) : priceFmtLow.format(price);
}

/**
 * Format large numbers with T/B/M/K suffixes.
 */
export function formatLargeNumber(num: number): string {
  if (num >= 1e12) return `${(num / 1e12).toFixed(2)} mia. kr.`;
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)} mia. kr.`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)} mio. kr.`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K kr.`;
  return `${num.toFixed(2)} kr.`;
}

/**
 * Format a percentage with sign prefix.
 */
export function formatPercentage(pct: number): string {
  const sign = pct >= 0 ? '+' : '';
  return `${sign}${pct.toFixed(2)}%`;
}

/**
 * Format volume numbers.
 */
export function formatVolume(volume: number): string {
  if (volume >= 1e9) return `${(volume / 1e9).toFixed(2)}B`;
  if (volume >= 1e6) return `${(volume / 1e6).toFixed(2)}M`;
  if (volume >= 1e3) return `${(volume / 1e3).toFixed(2)}K`;
  return volume.toFixed(0);
}

/**
 * Format supply numbers.
 */
export function formatSupply(supply: number): string {
  if (supply >= 1e9) return `${(supply / 1e9).toFixed(2)}B`;
  if (supply >= 1e6) return `${(supply / 1e6).toFixed(2)}M`;
  return supplyFmt.format(Math.round(supply));
}

/**
 * Convert a CoinGecko coin symbol to Binance stream symbol.
 */
export function coinIdToBinanceSymbol(coinSymbol: string): string {
  return `${coinSymbol.toLowerCase()}usdt`;
}

/**
 * Convert a Binance symbol back to a coin symbol.
 */
export function binanceSymbolToCoinSymbol(binanceSymbol: string): string {
  return binanceSymbol.replace(/usdt$/i, '').toLowerCase();
}

/**
 * Join class names, filtering out falsy values.
 */
export function cn(
  ...classes: (string | boolean | undefined | null)[]
): string {
  return classes.filter(Boolean).join(' ');
}

/**
 * Get the Tailwind color class for a price change.
 */
export function getPriceChangeColor(change: number): string {
  if (change > 0) return 'text-success';
  if (change < 0) return 'text-danger';
  return 'text-default-500';
}
