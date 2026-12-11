import type { IconSvgElement } from "@hugeicons/react";
import {
  ChartAnalysisIcon,
  Building03Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  DatabaseIcon,
  FileAddIcon,
  Files01Icon,
  Home01Icon,
  ScanLineIcon,
  SecurityCheckIcon,
  Settings01Icon,
  Tag01Icon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import type { LinkProps } from "@tanstack/react-router";
import type { RoleCode } from "@/features/master/users/types";

export interface NavItem {
  label: string;
  to: NonNullable<LinkProps["to"]>;
  icon: IconSvgElement;
  roles: RoleCode[];
  exact?: boolean;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

export const SIDEBAR_NAV_GROUPS: NavGroup[] = [
  {
    label: "Utama",
    items: [
      {
        label: "Dashboard",
        to: "/dashboard",
        icon: Home01Icon,
        roles: ["admin", "security", "hr", "supervisor", "employee"],
        exact: true,
      },
    ],
  },
  {
    label: "Perizinan",
    items: [
      {
        label: "Ajukan Izin",
        to: "/permits/new",
        icon: FileAddIcon,
        roles: ["admin", "hr", "supervisor", "employee"],
      },
      {
        label: "Riwayat Pengajuan",
        to: "/permits/history",
        icon: Clock01Icon,
        roles: ["admin", "hr", "supervisor", "employee"],
      },
      {
        label: "Persetujuan",
        to: "/permits/approvals",
        icon: CheckmarkCircle02Icon,
        roles: ["admin", "hr", "supervisor"],
      },
      {
        label: "Semua Pengajuan",
        to: "/permits",
        icon: Files01Icon,
        roles: ["admin", "hr", "security"],
        exact: true,
      },
      {
        label: "Verifikasi",
        to: "/permits/verify",
        icon: ScanLineIcon,
        roles: ["admin", "security"],
      },
    ],
  },
  {
    label: "Analitik",
    items: [
      {
        label: "Laporan",
        to: "/analytics/reports",
        icon: ChartAnalysisIcon,
        roles: ["admin", "hr"],
      },
    ],
  },
  {
    label: "Master",
    items: [
      {
        label: "Pengguna",
        to: "/master/users",
        icon: UserMultiple02Icon,
        roles: ["admin", "hr"],
      },
      {
        label: "Departemen",
        to: "/master/departments",
        icon: Building03Icon,
        roles: ["admin", "hr"],
      },
      {
        label: "Kategori Barang",
        to: "/master/item-categories",
        icon: Tag01Icon,
        roles: ["admin"],
      },
    ],
  },
  {
    label: "Sistem",
    items: [
      {
        label: "Percobaan Login",
        to: "/system/login-attempts",
        icon: SecurityCheckIcon,
        roles: ["admin"],
      },
      {
        label: "Backup Database",
        to: "/system/backup",
        icon: DatabaseIcon,
        roles: ["admin"],
      },
      {
        label: "Pengaturan",
        to: "/system/settings",
        icon: Settings01Icon,
        roles: ["admin"],
      },
    ],
  },
];
