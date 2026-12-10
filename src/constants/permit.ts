export const PERMIT_TYPES = [
  { value: "goods", label: "Barang & Kendaraan", enabled: true },
  { value: "employee_exit", label: "Karyawan Keluar", enabled: false },
] as const;

export type PermitType = (typeof PERMIT_TYPES)[number]["value"];

export const ACTIVE_PERMIT_TYPES = PERMIT_TYPES.filter((type) => type.enabled);
