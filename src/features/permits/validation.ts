import { TIME_24H_PATTERN } from "./constants";
import type { CategoryOption, GoodsPermitErrors, GoodsPermitFormValues } from "./types";
import { isRowFilled, todayString } from "./utils";

/** Validasi sisi klien; server tetap sumber kebenaran. */
export const validateGoodsPermit = (
  values: GoodsPermitFormValues,
  categories: CategoryOption[],
): GoodsPermitErrors => {
  const errors: GoodsPermitErrors = {};
  const category = categories.find((item) => item.id === values.category_id);

  if (!values.requester_id) errors.requester_id = "Pemohon wajib dipilih";
  if (!category) errors.category_id = "Pilih satu kategori barang";

  if (!values.out_date) {
    errors.out_date = "Tanggal keluar wajib diisi";
  } else if (values.out_date < todayString()) {
    errors.out_date = "Tanggal keluar tidak boleh sebelum hari ini";
  }

  if (!TIME_24H_PATTERN.test(values.out_time)) {
    errors.out_time = "Gunakan format 24 jam, contoh 14:30";
  }

  if (values.has_return) {
    if (!values.return_date) errors.return_date = "Tanggal kembali wajib diisi";
    if (!TIME_24H_PATTERN.test(values.return_time)) {
      errors.return_time = "Gunakan format 24 jam, contoh 17:00";
    }

    if (
      !errors.out_date &&
      !errors.out_time &&
      !errors.return_date &&
      !errors.return_time &&
      `${values.return_date}T${values.return_time}` <= `${values.out_date}T${values.out_time}`
    ) {
      errors.return_date = "Waktu kembali harus setelah waktu keluar";
    }
  }

  if (!values.purpose.trim()) errors.purpose = "Keperluan wajib diisi";
  else if (values.purpose.length > 500) errors.purpose = "Keperluan maksimal 500 karakter";

  if (values.ownership_status === "BORROWED" && !values.borrow_note.trim()) {
    errors.borrow_note = "Catatan peminjaman wajib diisi bila barang dipinjam";
  }

  if (category?.requires_vehicle) {
    if (!values.vehicle_plate_no.trim()) errors.vehicle_plate_no = "No. Pol wajib diisi";
    if (!values.vehicle_driver.trim()) errors.vehicle_driver = "Nama driver wajib diisi";
  }

  const filled = values.items.filter(isRowFilled);
  const partial = filled.some((row) => !row.item_name.trim() || !row.qty.trim());

  if (partial) {
    errors.items = "Lengkapi nama dan qty pada setiap baris barang";
  } else if (category && !category.requires_vehicle && filled.length === 0) {
    errors.items = "Minimal 1 barang harus diisi";
  }

  return errors;
};
