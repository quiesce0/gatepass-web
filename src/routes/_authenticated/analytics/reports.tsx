import { createFileRoute } from "@tanstack/react-router";
import { ReportsPage } from "@/features/reports/components/reports-page";
import type {
  ReportDateField,
  ReportGroupBy,
  ReportSearch,
} from "@/features/reports/types";
import type { OwnershipStatus, PermitStatus } from "@/features/permits/types";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const STATUSES = new Set<string>(["PENDING", "APPROVED", "REJECTED", "CANCELLED"]);
const OWNERSHIPS = new Set<string>(["NONE", "BORROWED", "PERSONAL", "COOPERATIVE"]);

const asDate = (value: unknown): string | undefined =>
  typeof value === "string" && DATE_RE.test(value) ? value : undefined;

export const Route = createFileRoute("/_authenticated/analytics/reports")({
  staticData: { breadcrumb: "Laporan" },
  validateSearch: (search: Record<string, unknown>): ReportSearch => ({
    tab: search.tab === "outstanding" ? "outstanding" : undefined,
    from: asDate(search.from),
    to: asDate(search.to),
    date_field:
      search.date_field === "created_at" || search.date_field === "planned_out_at"
        ? (search.date_field as ReportDateField)
        : undefined,
    group_by:
      search.group_by === "day" || search.group_by === "month" || search.group_by === "year"
        ? (search.group_by as ReportGroupBy)
        : undefined,
    status:
      typeof search.status === "string" && STATUSES.has(search.status)
        ? (search.status as PermitStatus)
        : undefined,
    ownership_status:
      typeof search.ownership_status === "string" && OWNERSHIPS.has(search.ownership_status)
        ? (search.ownership_status as OwnershipStatus)
        : undefined,
    q: typeof search.q === "string" && search.q.trim() ? search.q.trim() : undefined,
    overdue_only: search.overdue_only === true || search.overdue_only === "true" || search.overdue_only === "1" ? true : undefined,
    page: Number(search.page) > 1 ? Math.trunc(Number(search.page)) : undefined,
  }),
  component: ReportsPage,
});
