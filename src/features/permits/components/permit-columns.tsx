import type { ComponentProps } from "react";
import { DataTable } from "@/components/shared/data-table";
import type { Permit } from "../types";
import { formatPlannedTime } from "../utils";
import { PermitStatusBadge } from "./permit-status-badge";

export const PERMIT_COLUMNS: ComponentProps<typeof DataTable<Permit>>["columns"] = [
  {
    id: "permit_no",
    header: "No. izin",
    colClassName: "w-[170px]",
    cell: (permit) => (
      <span className="block truncate text-xsm font-medium tabular-nums">{permit.permit_no}</span>
    ),
  },
  {
    id: "requester",
    header: "Pemohon",
    colClassName: "w-[220px]",
    cell: (permit) => (
      <div className="min-w-0">
        <p className="truncate text-xsm font-medium">{permit.requester?.full_name ?? "-"}</p>
        <p className="truncate text-tiny text-muted-foreground">
          {[permit.requester?.employee_number, permit.department?.name].filter(Boolean).join(" · ")}
        </p>
      </div>
    ),
  },
  {
    id: "category",
    header: "Kategori",
    colClassName: "w-[200px]",
    cell: (permit) => {
      const category = permit.goods?.category;

      return category ? (
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="size-3 shrink-0 rounded-full border border-black/10"
            style={{ backgroundColor: category.color }}
            aria-hidden
          />
          <span className="truncate text-xsm">{category.name}</span>
        </div>
      ) : (
        <span className="text-xsm text-muted-foreground">-</span>
      );
    },
  },
  {
    id: "out",
    header: "Waktu keluar",
    colClassName: "w-[170px]",
    cell: (permit) => (
      <span className="text-xsm tabular-nums">{formatPlannedTime(permit.planned_out_at)}</span>
    ),
  },
  {
    id: "status",
    header: "Status",
    colClassName: "w-32",
    cell: (permit) => <PermitStatusBadge status={permit.status} />,
  },
];
