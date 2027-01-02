import { http } from "@/lib/http";
import { getData } from "@/lib/utils/api";
import type {
  LaravelPaginated,
  ReportByCategory,
  ReportByDepartment,
  ReportEmployeeRow,
  ReportExportKind,
  ReportOutstandingRow,
  ReportPermitRow,
  ReportSearch,
  ReportSummary,
  ReportTrend,
} from "./types";

const toParams = (search: ReportSearch, extra?: Record<string, string | undefined>) => {
  const params: Record<string, string> = {};

  if (search.from) params.from = search.from;
  if (search.to) params.to = search.to;
  if (search.date_field) params.date_field = search.date_field;
  if (search.group_by) params.group_by = search.group_by;
  if (search.status) params.status = search.status;
  if (search.ownership_status) params.ownership_status = search.ownership_status;
  if (search.q) params.q = search.q;
  if (search.overdue_only) params.overdue_only = "1";
  if (search.page && search.page > 1) params.page = String(search.page);

  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      if (value) params[key] = value;
    }
  }

  return params;
};

export const reportService = {
  summary: (search: ReportSearch) =>
    getData<ReportSummary>(http.get("reports/summary", { searchParams: toParams(search) })),
  trend: (search: ReportSearch) =>
    getData<ReportTrend>(http.get("reports/trend", { searchParams: toParams(search) })),
  byCategory: (search: ReportSearch) =>
    getData<ReportByCategory>(http.get("reports/by-category", { searchParams: toParams(search) })),
  byDepartment: (search: ReportSearch) =>
    getData<ReportByDepartment>(
      http.get("reports/by-department", { searchParams: toParams(search) }),
    ),
  byEmployee: (search: ReportSearch, perPage = 10) =>
    http
      .get("reports/by-employee", { searchParams: toParams(search, { per_page: String(perPage) }) })
      .json<LaravelPaginated<ReportEmployeeRow>>(),
  outstanding: (search: ReportSearch, perPage = 25) =>
    http
      .get("reports/outstanding", { searchParams: toParams(search, { per_page: String(perPage) }) })
      .json<LaravelPaginated<ReportOutstandingRow>>(),
  permits: (search: ReportSearch, perPage = 25) =>
    http
      .get("reports/permits", { searchParams: toParams(search, { per_page: String(perPage) }) })
      .json<LaravelPaginated<ReportPermitRow>>(),
};

export const fetchAllPages = async <T,>(
  fetcher: (page: number) => Promise<LaravelPaginated<T>>,
  maxPages = 50,
): Promise<T[]> => {
  const first = await fetcher(1);
  const rows = [...first.data];
  const lastPage = Math.min(first.last_page, maxPages);

  for (let page = 2; page <= lastPage; page += 1) {
    const next = await fetcher(page);
    rows.push(...next.data);
  }

  return rows;
};

const parseFilename = (disposition: string | null, fallback: string): string => {
  if (!disposition) return fallback;

  const match = disposition.match(/filename="?([^"]+)"?/i);

  return match?.[1] ?? fallback;
};

export const triggerDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};

export const downloadReportCsv = async (kind: ReportExportKind, search: ReportSearch) => {
  const response = await http.get(`reports/${kind}/export`, {
    searchParams: toParams({ ...search, page: undefined }),
    headers: { Accept: "text/csv" },
  });

  const blob = await response.blob();
  const filename = parseFilename(
    response.headers.get("content-disposition"),
    `laporan-${kind}.csv`,
  );

  triggerDownload(blob, filename);
};
