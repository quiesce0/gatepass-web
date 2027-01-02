import { createFileRoute } from "@tanstack/react-router";
import { BackupsPage } from "@/features/system/backups/components/backups-page";
import type { BackupSearch } from "@/features/system/backups/types";

export const Route = createFileRoute("/_authenticated/system/backup")({
  validateSearch: (search: Record<string, unknown>): BackupSearch => ({
    page: Number(search.page) > 1 ? Math.trunc(Number(search.page)) : undefined,
  }),
  component: BackupsPage,
});
