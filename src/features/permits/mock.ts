// DATA CONTOH untuk pratinjau tampilan. Ganti dengan data API (kategori, karyawan,
// alur persetujuan) saat backend pengajuan izin siap, lalu hapus berkas ini.
import type { ApprovalFlowStep, CategoryOption, PermitEmployee } from "./types";

export const MOCK_CATEGORIES: CategoryOption[] = [
  {
    id: "cat-sample",
    name: "Sample produk",
    description: "Sample untuk pelanggan atau pengujian",
    color: "#3B82F6",
    requires_vehicle: false,
  },
  {
    id: "cat-machine",
    name: "Mesin / Peralatan Teknik",
    description: "Mesin, spare part, alat teknik",
    color: "#F97316",
    requires_vehicle: false,
  },
  {
    id: "cat-waste",
    name: "Limbah produksi",
    description: "Scrap dan limbah hasil produksi",
    color: "#22C55E",
    requires_vehicle: false,
  },
  {
    id: "cat-personal",
    name: "Barang pribadi",
    description: "Barang milik karyawan",
    color: "#A855F7",
    requires_vehicle: false,
  },
  {
    id: "cat-office",
    name: "Peralatan kantor",
    description: "Laptop, printer, perlengkapan kantor",
    color: "#14B8A6",
    requires_vehicle: false,
  },
  {
    id: "cat-vehicle",
    name: "Kendaraan",
    description: "Kendaraan keluar area",
    color: "#EF4444",
    requires_vehicle: true,
  },
];

const production = { department_id: "dept-prod", department_name: "Production" };

export const MOCK_EMPLOYEES: PermitEmployee[] = [
  { id: "emp-manager", national_id: "100006", full_name: "Rina Wijaya", level: "MANAGER", ...production },
  { id: "emp-supervisor", national_id: "100005", full_name: "Budi Santoso", level: "SUPERVISOR", ...production },
  { id: "emp-staff", national_id: "100002", full_name: "Andi Pratama", level: "STAFF", ...production },
  { id: "emp-staff-2", national_id: "100007", full_name: "Sari Lestari", level: "STAFF", ...production },
];

export type Persona = "staff" | "supervisor" | "manager";

export const PERSONA_LABELS: Record<Persona, string> = {
  staff: "Staff",
  supervisor: "Supervisor",
  manager: "Manager",
};

const PERSONA_EMPLOYEE: Record<Persona, string> = {
  staff: "emp-staff",
  supervisor: "emp-supervisor",
  manager: "emp-manager",
};

export const getPersona = (persona: Persona): PermitEmployee =>
  MOCK_EMPLOYEES.find((employee) => employee.id === PERSONA_EMPLOYEE[persona])!;

/** Meniru aturan: Staff -> Supervisor (kosong -> Manager) lalu HR; Supervisor -> Manager lalu HR; Manager -> lewati lalu HR. */
export const buildApprovalFlow = (
  requester: PermitEmployee,
  creatorId: string,
): ApprovalFlowStep[] => {
  const sameDepartment = MOCK_EMPLOYEES.filter(
    (employee) => employee.department_id === requester.department_id && employee.id !== requester.id,
  );
  const byLevel = (level: PermitEmployee["level"]) =>
    sameDepartment.filter((employee) => employee.level === level);

  let stageOne: PermitEmployee[] = [];

  if (requester.level === "STAFF") {
    const supervisors = byLevel("SUPERVISOR");
    stageOne = supervisors.length > 0 ? supervisors : byLevel("MANAGER");
  } else if (requester.level === "SUPERVISOR") {
    stageOne = byLevel("MANAGER");
  }

  const skipped = requester.level === "MANAGER";

  return [
    {
      step_no: 1,
      label: "Atasan departemen",
      names: stageOne.map((employee) => employee.full_name),
      skipped,
      auto_approved: stageOne.some((employee) => employee.id === creatorId),
    },
    {
      step_no: 2,
      label: "Personalia (HR)",
      names: ["Tim HR"],
    },
  ];
};
