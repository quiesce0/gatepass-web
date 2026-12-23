import { queryOptions } from "@tanstack/react-query";
import { DASHBOARD_KEYS, DASHBOARD_REFETCH_MS } from "./constants";
import { dashboardService } from "./services";

export const dashboardQuery = () =>
  queryOptions({
    queryKey: DASHBOARD_KEYS.all,
    queryFn: ({ signal }) => dashboardService.get(signal),
    refetchInterval: DASHBOARD_REFETCH_MS,
  });
