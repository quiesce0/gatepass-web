import { queryOptions } from "@tanstack/react-query";
import { reportService } from "./services";
import type { ReportSearch } from "./types";

const filterKey = (search: ReportSearch) => ({
  from: search.from,
  to: search.to,
  date_field: search.date_field,
  status: search.status,
  ownership_status: search.ownership_status,
  q: search.q,
});

export const reportSummaryQuery = (search: ReportSearch) =>
  queryOptions({
    queryKey: ["reports", "summary", filterKey(search)],
    queryFn: () => reportService.summary(search),
  });

export const reportTrendQuery = (search: ReportSearch) =>
  queryOptions({
    queryKey: ["reports", "trend", { ...filterKey(search), group_by: search.group_by }],
    queryFn: () => reportService.trend(search),
  });

export const reportByCategoryQuery = (search: ReportSearch) =>
  queryOptions({
    queryKey: ["reports", "by-category", filterKey(search)],
    queryFn: () => reportService.byCategory(search),
  });

export const reportByDepartmentQuery = (search: ReportSearch) =>
  queryOptions({
    queryKey: ["reports", "by-department", filterKey(search)],
    queryFn: () => reportService.byDepartment(search),
  });

export const reportByEmployeeQuery = (search: ReportSearch) =>
  queryOptions({
    queryKey: ["reports", "by-employee", { ...filterKey(search), page: search.page }],
    queryFn: () => reportService.byEmployee(search),
  });

export const reportOutstandingQuery = (search: ReportSearch) =>
  queryOptions({
    queryKey: [
      "reports",
      "outstanding",
      { ...filterKey(search), overdue_only: search.overdue_only, page: search.page },
    ],
    queryFn: () => reportService.outstanding(search),
  });
