import type { CategoryOption, GoodsPermitFormValues, ItemRow } from "./types";

const pad = (value: number) => String(value).padStart(2, "0");

/** Tanggal lokal `YYYY-MM-DD` (bukan UTC). */
export const todayString = () => {
  const now = new Date();

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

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

/** Bentuk sementara untuk API pengajuan; sesuaikan dengan kontrak saat backend dibuat. */
export const toPayload = (values: GoodsPermitFormValues, category: CategoryOption) => ({
  requester_id: values.requester_id,
  category_id: values.category_id,
  planned_out_at: `${values.out_date} ${values.out_time}`,
  planned_return_at: values.has_return ? `${values.return_date} ${values.return_time}` : null,
  purpose: values.purpose.trim(),
  ownership_status: values.ownership_status,
  borrow_note: values.ownership_status === "BORROWED" ? values.borrow_note.trim() : null,
  vehicle_plate_no: category.requires_vehicle ? values.vehicle_plate_no.trim().toUpperCase() : null,
  vehicle_driver: category.requires_vehicle ? values.vehicle_driver.trim() : null,
  items: values.items
    .filter(isRowFilled)
    .map((row) => ({ item_name: row.item_name.trim(), qty: row.qty.trim() })),
  photos: values.photos,
});
