import { queryOptions } from "@tanstack/react-query";
import { backupService } from "./services";

/**
 * Query options for paginated database backup runs.
 */
export const backupsQuery = (page = 1) =>
  queryOptions({
    queryKey: ["system", "backups", page],
    queryFn: () => backupService.list(page),
  });
