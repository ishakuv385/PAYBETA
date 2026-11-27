/**
 * Multi-currency & Minor-unit (Kobo/Cents/Pence) formatting utilities for PayBeta
 */

export type SupportedCurrency = 'NGN' | 'USD' | 'GBP';

export function formatCurrency(
  amount: number,
  currency: SupportedCurrency = 'NGN',
  includeDecimals = true
): string {
  const localeMap: Record<SupportedCurrency, string> = {
    NGN: 'en-NG',
    USD: 'en-US',
    GBP: 'en-GB',
  };

  return new Intl.NumberFormat(localeMap[currency], {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: includeDecimals ? 2 : 0,
    maximumFractionDigits: includeDecimals ? 2 : 0,
  }).format(amount);
}

export function formatMinorUnits(minorAmount: number, currency: SupportedCurrency = 'NGN'): string {
  return formatCurrency(minorAmount / 100, currency, true);
}

export function formatNaira(amount: number, includeDecimals = true): string {
  return formatCurrency(amount, 'NGN', includeDecimals);
}

export function formatCompactNaira(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `₦${(amount / 1_000_000_000).toFixed(2)}B`;
  }
  if (amount >= 1_000_000) {
    return `₦${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `₦${(amount / 1_000).toFixed(0)}k`;
  }
  return `₦${amount.toLocaleString()}`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatPercent(value: number, decimals = 2): string {
  return `${value.toFixed(decimals)}%`;
}
