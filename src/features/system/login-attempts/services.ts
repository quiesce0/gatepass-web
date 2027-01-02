import { http } from "@/lib/http";
import type { LoginAttemptResponse, LoginAttemptSearch } from "./types";

const toParams = (search: LoginAttemptSearch, extra?: Record<string, string | undefined>) => {
  const params: Record<string, string> = {};

  if (search.q) params.q = search.q;
  if (search.status) params.status = search.status;
  if (search.failure_reason) params.failure_reason = search.failure_reason;
  if (search.from) params.from = search.from;
  if (search.to) params.to = search.to;
  if (search.sort) params.sort = search.sort;
  if (search.page && search.page > 1) params.page = String(search.page);

  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      if (value) params[key] = value;
    }
  }

  return params;
};

const parseFilename = (disposition: string | null, fallback: string): string => {
  if (!disposition) return fallback;

  const match = disposition.match(/filename="?([^"]+)"?/i);

  return match?.[1] ?? fallback;
};

export const loginAttemptService = {
  list: (search: LoginAttemptSearch, perPage = 25) =>
    http
      .get("system/login-attempts", {
        searchParams: toParams(search, { per_page: String(perPage) }),
      })
      .json<LoginAttemptResponse>(),
  exportCsv: async (search: LoginAttemptSearch) => {
    const response = await http.get("system/login-attempts/export", {
      searchParams: toParams({ ...search, page: undefined }),
      headers: { Accept: "text/csv" },
    });

    const blob = await response.blob();
    const filename = parseFilename(
      response.headers.get("content-disposition"),
      "percobaan-login.csv",
    );

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  },
};
