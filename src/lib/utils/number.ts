const numberFormatter = new Intl.NumberFormat("id-ID");

/**
 * Formats a number with Indonesian digit grouping.
 *
 * @example formatNumber(1234567) // "1.234.567"
 */
export const formatNumber = (value: number): string => numberFormatter.format(value);
