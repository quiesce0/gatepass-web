import { http } from "@/lib/http";
import type { ResourceResponse } from "@/types/api/common";
import type { BackupPaginatedResponse, BackupRun } from "./types";

export const backupService = {
  /**
   * Fetch a paginated list of database backup runs.
   */
  list: (page = 1) =>
    http
      .get("system/backups", {
        searchParams: page > 1 ? { page: String(page) } : undefined,
      })
      .json<BackupPaginatedResponse>(),

  /**
   * Trigger a new manual database backup run.
   */
  start: () => http.post("system/backups").json<ResourceResponse<BackupRun>>(),

  /**
   * Download a completed backup archive as a browser file download.
   */
  download: async (backup: BackupRun) => {
    const response = await http.get(`system/backups/${backup.id}/download`, {
      headers: { Accept: "application/gzip, application/octet-stream" },
    });

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = backup.file_name ?? `backup-${backup.id}.sql.gz`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  },
};
