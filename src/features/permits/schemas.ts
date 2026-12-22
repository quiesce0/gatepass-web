import * as v from "valibot";
import {
  MAX_ITEM_ROWS,
  OWNERSHIP_OPTIONS,
  PERMIT_STATUS_OPTIONS,
  PHOTO_MAX_COUNT,
  TIME_24H_PATTERN,
} from "./constants";
import { isRowFilled, todayString } from "./utils";

const itemRowSchema = v.object({
  key: v.string(),
  item_name: v.pipe(v.string(), v.trim()),
  qty: v.pipe(v.string(), v.trim()),
});

const ownershipStatusSchema = v.picklist(
  OWNERSHIP_OPTIONS.map(({ value }) => value),
  "Status barang tidak valid",
);

export const goodsPermitFormSchema = v.pipe(
  v.object({
    requester_id: v.pipe(
      v.string(),
      v.nonEmpty("Pemohon wajib dipilih"),
      v.uuid("Pemohon tidak valid"),
    ),
    category_id: v.pipe(
      v.string(),
      v.nonEmpty("Pilih satu kategori barang"),
      v.uuid("Kategori tidak valid"),
    ),
    requires_vehicle: v.boolean(),
    out_date: v.pipe(
      v.string(),
      v.nonEmpty("Tanggal keluar wajib diisi"),
      v.check((value) => value >= todayString(), "Tanggal keluar tidak boleh sebelum hari ini"),
    ),
    out_time: v.pipe(v.string(), v.regex(TIME_24H_PATTERN, "Gunakan format 24 jam, contoh 14:30")),
    has_return: v.boolean(),
    return_date: v.string(),
    return_time: v.string(),
    purpose: v.pipe(
      v.string(),
      v.trim(),
      v.nonEmpty("Keperluan wajib diisi"),
      v.maxLength(500, "Keperluan maksimal 500 karakter"),
    ),
    ownership_status: ownershipStatusSchema,
    borrow_note: v.pipe(v.string(), v.trim(), v.maxLength(255, "Catatan maksimal 255 karakter")),
    vehicle_plate_no: v.pipe(v.string(), v.trim(), v.maxLength(20, "No. Pol maksimal 20 karakter")),
    vehicle_driver: v.pipe(
      v.string(),
      v.trim(),
      v.maxLength(100, "Nama driver maksimal 100 karakter"),
    ),
    items: v.pipe(
      v.array(itemRowSchema),
      v.maxLength(MAX_ITEM_ROWS, `Maksimal ${MAX_ITEM_ROWS} barang`),
      v.check(
        (rows) =>
          rows.every((row) => !isRowFilled(row) || (row.item_name !== "" && row.qty !== "")),
        "Lengkapi nama dan qty pada setiap baris barang",
      ),
      v.check(
        (rows) => rows.every((row) => row.item_name.length <= 255 && row.qty.length <= 50),
        "Nama barang maksimal 255 karakter dan qty maksimal 50 karakter",
      ),
    ),
    photos: v.pipe(
      v.array(v.instance(File)),
      v.maxLength(PHOTO_MAX_COUNT, `Foto maksimal ${PHOTO_MAX_COUNT}`),
    ),
  }),
  v.forward(
    v.partialCheck(
      [["requires_vehicle"], ["vehicle_plate_no"]],
      (input) => !input.requires_vehicle || input.vehicle_plate_no !== "",
      "No. Pol wajib diisi",
    ),
    ["vehicle_plate_no"],
  ),
  v.forward(
    v.partialCheck(
      [["requires_vehicle"], ["vehicle_driver"]],
      (input) => !input.requires_vehicle || input.vehicle_driver !== "",
      "Nama driver wajib diisi",
    ),
    ["vehicle_driver"],
  ),
  v.forward(
    v.partialCheck(
      [["requires_vehicle"], ["items"]],
      (input) => input.requires_vehicle || input.items.some(isRowFilled),
      "Minimal 1 barang harus diisi",
    ),
    ["items"],
  ),
  v.forward(
    v.partialCheck(
      [["ownership_status"], ["borrow_note"]],
      (input) => input.ownership_status !== "BORROWED" || input.borrow_note !== "",
      "Catatan peminjaman wajib diisi bila barang dipinjam",
    ),
    ["borrow_note"],
  ),
  v.forward(
    v.partialCheck(
      [["has_return"], ["return_date"]],
      (input) => !input.has_return || input.return_date !== "",
      "Tanggal kembali wajib diisi",
    ),
    ["return_date"],
  ),
  v.forward(
    v.partialCheck(
      [["has_return"], ["return_time"]],
      (input) => !input.has_return || TIME_24H_PATTERN.test(input.return_time),
      "Gunakan format 24 jam, contoh 17:00",
    ),
    ["return_time"],
  ),
  v.forward(
    v.partialCheck(
      [["has_return"], ["out_date"], ["out_time"], ["return_date"], ["return_time"]],
      (input) =>
        !input.has_return ||
        input.return_date === "" ||
        !TIME_24H_PATTERN.test(input.return_time) ||
        `${input.return_date}T${input.return_time}` > `${input.out_date}T${input.out_time}`,
      "Waktu kembali harus setelah waktu keluar",
    ),
    ["return_date"],
  ),
);

export const permitSearchSchema = v.object({
  page: v.fallback(v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))), undefined),
  q: v.fallback(v.optional(v.pipe(v.string(), v.maxLength(100))), undefined),
  status: v.fallback(
    v.optional(v.picklist(PERMIT_STATUS_OPTIONS.map(({ value }) => value))),
    undefined,
  ),
});

export type GoodsPermitFormInput = v.InferInput<typeof goodsPermitFormSchema>;
