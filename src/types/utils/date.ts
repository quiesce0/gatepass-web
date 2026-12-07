import type { DATE_FORMATS } from "@/constants/date";

export type DateInput = string | Date | number | null | undefined;

export type DateFormat = keyof typeof DATE_FORMATS;
