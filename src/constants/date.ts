export const DATE_FORMATS = {
  date: "dd/MM/yyyy",
  dateShort: "dd MMM yyyy",
  dateLong: "d MMMM yyyy",
  dateFull: "EEEE, d MMMM yyyy",
  dateTime: "dd/MM/yyyy HH:mm",
  dateTimeShort: "dd MMM yyyy, HH:mm",
  dateTimeLong: "d MMMM yyyy, HH:mm",
  dateTimeFull: "EEEE, d MMMM yyyy 'pukul' HH:mm",
  time: "HH:mm",
  timeWithSeconds: "HH:mm:ss",
  month: "MMMM yyyy",
  monthShort: "MMM yyyy",
  year: "yyyy",
  dayMonth: "dd MMMM",
  dayMonthShort: "dd MMM",
} as const;

export const DEFAULT_DATE_FORMAT = DATE_FORMATS.date;
export const DEFAULT_DATE_FALLBACK = "-";
