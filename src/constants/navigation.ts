import {
  Agreement02Icon,
  BuildingIcon,
  ChartAnalysisIcon,
  ContainerTruck01Icon,
  DashboardSquare03Icon,
  DatabaseIcon,
  DeliveryTruck01Icon,
  DepartementIcon,
  HistoryIcon,
  PackageIcon,
  PackageReceiveIcon,
  ResetPasswordIcon,
  Settings02Icon,
  UserListIcon,
  UsersIcon,
} from "@hugeicons/core-free-icons";
import type { NavGroup, NavItem } from "@/types/components/navigation";

export const MASTER_BASE_PATH = "/master";
export const SYSTEM_BASE_PATH = "/system";
export const ACCOUNT_BASE_PATH = "/account";

export const PRIMARY_NAV_ITEMS = [
  { label: "Dashboard", to: "/dashboard", icon: DashboardSquare03Icon },
  { label: "Pengiriman", to: "/outbound", icon: DeliveryTruck01Icon },
  { label: "Penerimaan", to: "/inbound", icon: PackageReceiveIcon },
  { label: "Laporan", to: "/reports", icon: ChartAnalysisIcon },
] as const satisfies readonly NavItem[];

export const MASTER_NAV_GROUPS = [
  {
    id: "partners",
    label: "Mitra",
    items: [
      { label: "Supplier", to: "/master/suppliers", icon: Agreement02Icon },
      { label: "Customer", to: "/master/customers", icon: UserListIcon },
      { label: "Ekspedisi", to: "/master/carriers", icon: ContainerTruck01Icon },
    ],
  },
  {
    id: "inventory",
    label: "Inventaris",
    items: [
      {
        label: "Barang",
        to: "/master/items",
        icon: PackageIcon,
        children: [
          { label: "Finished Good (FG)", to: "/master/items/finished-good" },
          { label: "Raw Material (RM)", to: "/master/items/raw-material" },
        ],
      },
    ],
  },
  {
    id: "organization",
    label: "Organisasi",
    items: [
      { label: "Perusahaan", to: "/master/companies", icon: BuildingIcon },
      { label: "Departemen", to: "/master/departments", icon: DepartementIcon },
      { label: "User", to: "/master/users", icon: UsersIcon },
    ],
  },
] as const satisfies readonly NavGroup[];

export const SYSTEM_NAV_GROUPS = [
  {
    id: "configuration",
    label: "Konfigurasi",
    items: [{ label: "Pengaturan", to: "/system/settings", icon: Settings02Icon }],
  },
  {
    id: "security",
    label: "Keamanan",
    items: [{ label: "Riwayat Login", to: "/system/login-attempts", icon: HistoryIcon }],
  },
  {
    id: "maintenance",
    label: "Pemeliharaan",
    items: [{ label: "Backup & Restore", to: "/system/backups", icon: DatabaseIcon }],
  },
] as const satisfies readonly NavGroup[];

export const USER_NAV_GROUPS = [
  {
    id: "account",
    label: "Akun",
    items: [{ label: "Ganti Password", to: "/account/password", icon: ResetPasswordIcon }],
  },
] as const satisfies readonly NavGroup[];
