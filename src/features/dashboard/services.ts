import { http } from "@/lib/http";
import { getData } from "@/lib/utils/api";
import type { Dashboard } from "./types";

export const dashboardService = {
  get: (signal?: AbortSignal): Promise<Dashboard> =>
    getData<Dashboard>(http.get("dashboard", { signal })),
};
