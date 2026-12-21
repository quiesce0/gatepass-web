import { formatDate } from "@/lib/utils/date";
import type { CategoryOption, GoodsPermitFormValues, ItemRow } from "./types";

const DATE_TIME_PATTERN = "d MMM yyyy, HH:mm";

export const todayString = () => formatDate(new Date(), "yyyy-MM-dd");

export const formatPlannedTime = (value: string | null | undefined) =>
  formatDate(value, DATE_TIME_PATTERN);

export const formatDateTime = (value: string | null | undefined) =>
  formatDate(value, DATE_TIME_PATTERN);

export const formatBytes = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

export const newItemRow = (): ItemRow => ({
  key: crypto.randomUUID(),
  item_name: "",
  qty: "",
});

export const formatTime24 = (raw: string) => {
  const digits = raw.replace(/\D/g, "").slice(0, 4);

  return digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
};

export const isRowFilled = (row: ItemRow) => row.item_name.trim() !== "" || row.qty.trim() !== "";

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

  values.items.filter(isRowFilled).forEach((row, index) => {
    body.append(`items[${index}][item_name]`, row.item_name.trim());
    body.append(`items[${index}][qty]`, row.qty.trim());
  });

  values.photos.forEach((photo, index) => {
    body.append(`photos[${index}]`, photo);
  });

  return body;
};
