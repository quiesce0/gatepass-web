import type { OwnershipStatus } from "./types";

export const OWNERSHIP_OPTIONS: { value: OwnershipStatus; label: string }[] = [
  { value: "NONE", label: "Tidak ada" },
  { value: "BORROWED", label: "Dipinjam" },
  { value: "PERSONAL", label: "Dimiliki pribadi" },
  { value: "COOPERATIVE", label: "Dibeli koperasi" },
];

export const MAX_ITEM_ROWS = 20;

export const PHOTO_MAX_COUNT = 5;
export const PHOTO_MAX_SIZE_MB = 5;
export const PHOTO_ACCEPT = "image/jpeg,image/png,image/webp";

export const TIME_24H_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
