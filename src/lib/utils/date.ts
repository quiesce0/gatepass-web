import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";
import { id } from "date-fns/locale";
import { DATE_FORMATS } from "@/constants/date";
import type { DateInput } from "@/types/utils/date";

/**
 * Converts a value into a valid Date.
 *
 * @example toDate("2026-10-28")
 * @example toDate(null) // null
 */
export const toDate = (value: DateInput): Date | null => {
  if (value == null || value === "") return null;

  const date = typeof value === "string" ? parseISO(value) : new Date(value);

  return isValid(date) ? date : null;
};

/**
 * Formats a date as an ISO calendar date (YYYY-MM-DD) for API params.
 *
 * @example toISODate(new Date(2026, 9, 28)) // "2026-10-28"
 * @example toISODate(undefined) // undefined
 */
export const toISODate = (value: DateInput): string | undefined => {
  const date = toDate(value);

  return date ? format(date, "yyyy-MM-dd") : undefined;
};

/**
 * Formats a date using an optional date-fns pattern.
 *
 * @example formatDate("2026-10-28") // "28/10/2026"
 * @example formatDate("2026-10-28", "dd MMM yyyy") // "28 Okt 2026"
 * @example formatDate(null) // "-"
 */
export const formatDate = (
  value: DateInput,
  pattern: string = DATE_FORMATS.date,
  fallback = "-",
): string => {
  const date = toDate(value);

  return date ? format(date, pattern, { locale: id }) : fallback;
};

/**
 * Formats a date using a predefined format.
 *
 * @example formatDatePreset("2026-10-28", "dateLong") // "28 Oktober 2026"
 * @example formatDatePreset("2026-10-28T14:30:00", "dateTime") // "28/10/2026 14:30"
 */
export const formatDatePreset = (
  value: DateInput,
  format: keyof typeof DATE_FORMATS,
  fallback = "-",
): string => formatDate(value, DATE_FORMATS[format], fallback);

/**
 * Formats a date as relative time with a suffix.
 *
 * @example formatRelativeDate(new Date()) // "kurang dari satu menit yang lalu"
 * @example formatRelativeDate(null) // "-"
 */
export const formatRelativeDate = (value: DateInput, fallback = "-"): string => {
  const date = toDate(value);

  return date ? formatDistanceToNow(date, { addSuffix: true, locale: id }) : fallback;
};

/**
 * Formats a date as relative time without a suffix.
 *
 * @example formatDistanceDate(new Date()) // "kurang dari satu menit"
 */
export const formatDistanceDate = (value: DateInput, fallback = "-"): string => {
  const date = toDate(value);

  return date ? formatDistanceToNow(date, { locale: id }) : fallback;
};

/**
 * Checks whether a value is a valid date.
 *
 * @example isValidDate("2026-10-28") // true
 * @example isValidDate("invalid") // false
 */
export const isValidDate = (value: DateInput): boolean => toDate(value) !== null;
