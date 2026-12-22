import { formatDate } from "@/lib/utils/date";
import type { CategoryOption, GoodsPermitFormValues, ItemRow } from "./types";

const PERMIT_DATE_TIME_FORMAT = "d MMM yyyy, HH:mm";

export const formatPermitDateTime = (value: string | null | undefined) =>
  formatDate(value, PERMIT_DATE_TIME_FORMAT);

export const todayString = () => formatDate(new Date(), "yyyy-MM-dd");

export const formatBytes = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;

  return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
};

export const newItemRow = (): ItemRow => ({
  key: crypto.randomUUID(),
  item_name: "",
  qty: "",
});

export const formatTime24 = (raw: string): string => {
  const digits = raw.replace(/\D/g, "").slice(0, 4);

  return digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
};

export const isRowFilled = (row: ItemRow): boolean =>
  row.item_name.trim() !== "" || row.qty.trim() !== "";

export const toGoodsPermitFormData = (
  values: GoodsPermitFormValues,
  category: CategoryOption,
): FormData => {
  const body = new FormData();

  body.append("requester_id", values.requester_id);
  body.append("category_id", values.category_id);
  body.append("planned_out_at", `${values.out_date} ${values.out_time}`);

  if (values.has_return) {
    body.append("planned_return_at", `${values.return_date} ${values.return_time}`);
  }

  body.append("purpose", values.purpose.trim());
  body.append("ownership_status", values.ownership_status);

  if (values.ownership_status === "BORROWED") {
    body.append("borrow_note", values.borrow_note.trim());
  }

  if (category.requires_vehicle) {
    body.append("vehicle_plate_no", values.vehicle_plate_no.trim().toUpperCase());
    body.append("vehicle_driver", values.vehicle_driver.trim());
  }

  values.items.filter(isRowFilled).forEach((item, index) => {
    body.append(`items[${index}][item_name]`, item.item_name.trim());
    body.append(`items[${index}][qty]`, item.qty.trim());
  });

  values.photos.forEach((photo, index) => {
    body.append(`photos[${index}]`, photo);
  });

  return body;
};

const errorText = (errors: unknown[]): string | undefined => {
  const first = errors[0];

  if (typeof first === "string") return first;

  return (first as { message?: string } | undefined)?.message;
};

type FieldMeta = {
  isTouched: boolean;
  isValid: boolean;
  errors: unknown[];
};

export const getFieldError = ({ isTouched, isValid, errors }: FieldMeta) =>
  isTouched && !isValid ? errorText(errors) : undefined;
