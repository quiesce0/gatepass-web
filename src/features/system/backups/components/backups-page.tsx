import {
  CheckmarkCircle02Icon,
  Copy01Icon,
  Download01Icon,
  PlayIcon,
  SecurityBlockIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { TableActions } from "@/components/shared/table-actions";
import { Pagination } from "@/components/shared/table-pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { formatPermitDateTime } from "@/features/permits/utils";
import { toast } from "@/lib/toast";
import { toErrorMessage } from "@/lib/utils/api";
import { backupsQuery } from "../queries";
import { backupService } from "../services";
import type { BackupRun, BackupStatus } from "../types";

const routeApi = getRouteApi("/_authenticated/system/backup");

const STATUS_LABELS: Record<BackupStatus, string> = {
  RUNNING: "Berjalan",
  SUCCESS: "Berhasil",
  FAILED: "Gagal",
};

const formatFileSize = (bytes: number | null): string => {
  if (bytes === null || bytes < 0) return "-";
  if (bytes < 1024) return `${bytes} B`;

  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${value.toFixed(value >= 10 ? 1 : 2)} ${units[unitIndex]}`;
};

const formatDuration = (startedAt: string, finishedAt: string | null): string | null => {
  if (!finishedAt) return null;

  const seconds = Math.max(
    0,
    Math.round((new Date(finishedAt).getTime() - new Date(startedAt).getTime()) / 1000),
  );

  if (seconds < 60) return `${seconds} dtk`;

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return remainingSeconds > 0 ? `${minutes} mnt ${remainingSeconds} dtk` : `${minutes} mnt`;
};

const shortenChecksum = (checksum: string | null): string => {
  if (!checksum) return "-";
  if (checksum.length <= 16) return checksum;

  return `${checksum.slice(0, 8)}…${checksum.slice(-8)}`;
};

export const BackupsPage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const queryClient = useQueryClient();

  const page = search.page ?? 1;
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isLoading, isFetching, error, refetch } = useQuery({
    ...backupsQuery(page),
    placeholderData: keepPreviousData,
    refetchInterval: (query) =>
      query.state.data?.data.some((row) => row.status === "RUNNING") ? 3000 : false,
  });

  const hasRunningBackup = data?.data.some((row) => row.status === "RUNNING") ?? false;

  const startMutation = useMutation({
    mutationFn: () => backupService.start(),
    onSuccess: () => {
      setActionError(null);
      toast.add({ title: "Backup database dijadwalkan.", type: "success" });
      void queryClient.invalidateQueries({ queryKey: ["system", "backups"] });
    },
    onError: (err) => {
      const message = toErrorMessage(err);
      setActionError(message);
      toast.add({ title: message, type: "error" });
    },
  });

  const handleDownload = async (backup: BackupRun) => {
    setDownloadingId(backup.id);
    setActionError(null);

    try {
      await backupService.download(backup);
    } catch (err) {
      const message = toErrorMessage(err);
      setActionError(message);
      toast.add({ title: message, type: "error" });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleCopyChecksum = async (backup: BackupRun) => {
    if (!backup.checksum_sha256) return;

    try {
      await navigator.clipboard.writeText(backup.checksum_sha256);
      setCopiedId(backup.id);
      toast.add({ title: "Checksum SHA-256 berhasil disalin.", type: "success" });
      setTimeout(() => {
        setCopiedId((prev) => (prev === backup.id ? null : prev));
      }, 2000);
    } catch {
      toast.add({ title: "Gagal menyalin checksum.", type: "error" });
    }
  };

  const renderStatusBadge = (status: BackupStatus) => {
    switch (status) {
      case "RUNNING":
        return (
          <Badge variant="warning">
            <Spinner />
            {STATUS_LABELS[status]}
          </Badge>
        );
      case "SUCCESS":
        return (
          <Badge variant="success">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} size={12} strokeWidth={2} />
            {STATUS_LABELS[status]}
          </Badge>
        );
      case "FAILED":
        return (
          <Badge variant="destructive">
            <HugeiconsIcon icon={SecurityBlockIcon} size={12} strokeWidth={2} />
            {STATUS_LABELS[status]}
          </Badge>
        );
    }
  };

  const toolbar = (
    <div className="flex min-w-0 items-center justify-between gap-2 p-3">
      <TableActions
        hasFilter={false}
        isFetching={isFetching}
        refreshLabel="Refresh daftar backup"
        onReset={() => { }}
        onRefresh={() => refetch()}
      />
    </div>
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight">Backup Database</h1>
          <p className="text-sm text-muted-foreground">
            Jadwal harian pukul 01:00 · File disimpan selama 14 hari sebelum dihapus otomatis
          </p>
        </div>

        <Button
          className="w-full sm:w-auto"
          disabled={startMutation.isPending || hasRunningBackup}
          onClick={() => startMutation.mutate()}
        >
          {startMutation.isPending || hasRunningBackup ? (
            <Spinner />
          ) : (
            <HugeiconsIcon icon={PlayIcon} size={16} strokeWidth={2} />
          )}
          {hasRunningBackup
            ? "Backup Berjalan..."
            : startMutation.isPending
              ? "Memulai..."
              : "Jalankan Backup"}
        </Button>
      </div>

      {(error || actionError) && (
        <Alert variant="destructive">
          <AlertDescription>{actionError ?? toErrorMessage(error)}</AlertDescription>
        </Alert>
      )}

      <DataTable<BackupRun>
        className={cn(
          "min-w-225 table-fixed transition-opacity",
          isFetching && !isLoading && "opacity-70",
        )}
        data={data?.data ?? []}
        isLoading={isLoading}
        getRowKey={(row) => row.id}
        toolbar={toolbar}
        footer={
          data && (
            <Pagination
              meta={{
                current_page: data.current_page,
                last_page: data.last_page,
                per_page: data.per_page,
                total: data.total,
              }}
              onPageChange={(nextPage) =>
                navigate({ search: { page: nextPage > 1 ? nextPage : undefined } })
              }
            />
          )
        }
        columns={[
          {
            id: "started_at",
            header: "Waktu Mulai",
            colClassName: "w-44",
            cell: (row) => {
              const duration = formatDuration(row.started_at, row.finished_at);

              return (
                <div className="min-w-0">
                  <p className="text-xsm tabular-nums">
                    {formatPermitDateTime(row.started_at)}
                  </p>
                  {duration && (
                    <p className="text-tiny text-muted-foreground tabular-nums">
                      Durasi {duration}
                    </p>
                  )}
                </div>
              );
            },
          },
          {
            id: "status",
            header: "Status",
            colClassName: "w-28",
            cell: (row) => renderStatusBadge(row.status),
          },
          {
            id: "file_name",
            header: "File Backup",
            cell: (row) => (
              <div className="min-w-0">
                <p
                  className={cn(
                    "truncate font-mono text-xsm",
                    !row.file_name && "text-muted-foreground",
                  )}
                  title={row.file_name ?? undefined}
                >
                  {row.file_name ?? (row.status === "SUCCESS" ? "Sudah kedaluwarsa (>14 hari)" : "-")}
                </p>
                {row.error_message && (
                  <p
                    className="truncate text-tiny text-destructive"
                    title={row.error_message}
                  >
                    {row.error_message}
                  </p>
                )}
              </div>
            ),
          },
          {
            id: "file_size_bytes",
            header: "Ukuran",
            colClassName: "w-24",
            cell: (row) => (
              <span className="text-xsm tabular-nums text-muted-foreground">
                {formatFileSize(row.file_size_bytes)}
              </span>
            ),
          },
          {
            id: "checksum_sha256",
            header: "SHA-256",
            colClassName: "w-52",
            cell: (row) => {
              if (!row.checksum_sha256) {
                return <span className="font-mono text-xsm text-muted-foreground">-</span>;
              }

              const isCopied = copiedId === row.id;

              return (
                <div className="flex items-center gap-1.5">
                  <span
                    className="font-mono text-xsm tabular-nums text-muted-foreground"
                    title={row.checksum_sha256}
                  >
                    {shortenChecksum(row.checksum_sha256)}
                  </span>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7 shrink-0 text-muted-foreground hover:text-foreground"
                    title="Salin SHA-256"
                    aria-label="Salin checksum SHA-256"
                    onClick={() => handleCopyChecksum(row)}
                  >
                    {isCopied ? (
                      <HugeiconsIcon
                        icon={Tick02Icon}
                        size={14}
                        strokeWidth={2}
                        className="text-emerald-600"
                      />
                    ) : (
                      <HugeiconsIcon icon={Copy01Icon} size={14} strokeWidth={2} />
                    )}
                  </Button>
                </div>
              );
            },
          },
          {
            id: "actions",
            header: "Aksi",
            colClassName: "w-28",
            cell: (row) => {
              const canDownload = row.status === "SUCCESS" && Boolean(row.file_name);
              const isDownloading = downloadingId === row.id;

              return (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!canDownload || isDownloading}
                  onClick={() => handleDownload(row)}
                >
                  {isDownloading ? (
                    <Spinner />
                  ) : (
                    <HugeiconsIcon icon={Download01Icon} size={14} strokeWidth={2} />
                  )}
                  Unduh
                </Button>
              );
            },
          },
        ]}
      />
    </div>
  );
};
