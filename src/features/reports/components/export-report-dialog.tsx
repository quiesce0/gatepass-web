import { Download01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { OptionSelect } from "@/components/shared/option-select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { OWNERSHIP_LABELS, PERMIT_STATUS_LABELS } from "@/features/permits/constants";
import { toErrorMessage } from "@/lib/utils/api";
import { exportReport } from "../export";
import type { ReportExportFormat, ReportExportKind, ReportSearch, ReportTab } from "../types";

const KIND_OPTIONS: { value: ReportExportKind; label: string }[] = [
  { value: "permits", label: "Detail izin barang" },
  { value: "by-employee", label: "Rekap per karyawan" },
  { value: "outstanding", label: "Barang belum kembali" },
];

const FORMAT_OPTIONS: { value: ReportExportFormat; label: string }[] = [
  { value: "xlsx", label: "Excel (.xlsx)" },
  { value: "pdf", label: "PDF (.pdf)" },
  { value: "csv", label: "CSV (.csv)" },
];

type ExportReportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  search: ReportSearch;
  activeTab: ReportTab;
};

export const ExportReportDialog = ({
  open,
  onOpenChange,
  search,
  activeTab,
}: ExportReportDialogProps) => {
  const [kind, setKind] = useState<ReportExportKind>(
    activeTab === "outstanding" ? "outstanding" : "permits",
  );
  const [format, setFormat] = useState<ReportExportFormat>("xlsx");
  const [includeSummary, setIncludeSummary] = useState(true);
  const [overdueOnly, setOverdueOnly] = useState(Boolean(search.overdue_only));
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (!next && isPending) return;
    onOpenChange(next);
  };

  const handleExport = async () => {
    if (isPending) return;

    setIsPending(true);
    setError(null);

    try {
      await exportReport(search, { kind, format, includeSummary, overdueOnly });
      onOpenChange(false);
    } catch (err) {
      setError(toErrorMessage(err));
    } finally {
      setIsPending(false);
    }
  };

  const activeFilters = [
    search.from || search.to ? `${search.from ?? "..."} s.d. ${search.to ?? "..."}` : "Bulan berjalan",
    search.date_field === "created_at" ? "Basis: tgl pengajuan" : "Basis: tgl keluar",
    search.status ? PERMIT_STATUS_LABELS[search.status] : null,
    search.ownership_status ? OWNERSHIP_LABELS[search.ownership_status] : null,
    search.q ? `Cari: "${search.q}"` : null,
  ].filter(Boolean);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ekspor Laporan</DialogTitle>
          <DialogDescription>
            Pilih jenis laporan dan format file. Data mengikuti filter yang sedang aktif.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="export-kind">Jenis laporan</Label>
            <OptionSelect
              id="export-kind"
              label="Jenis laporan"
              value={kind}
              options={KIND_OPTIONS}
              onChange={(value) => setKind(value as ReportExportKind)}
              className="w-full"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="export-format">Format file</Label>
            <OptionSelect
              id="export-format"
              label="Format file"
              value={format}
              options={FORMAT_OPTIONS}
              onChange={(value) => setFormat(value as ReportExportFormat)}
              className="w-full"
            />
          </div>

          {(format === "xlsx" || format === "pdf") && (
            <label className="flex cursor-pointer items-center gap-2.5 text-sm">
              <Checkbox
                checked={includeSummary}
                onCheckedChange={(checked) => setIncludeSummary(Boolean(checked))}
              />
              <span>
                {format === "xlsx"
                  ? "Sertakan sheet ringkasan"
                  : "Sertakan ringkasan di bagian atas"}
              </span>
            </label>
          )}

          {kind === "outstanding" && (
            <label className="flex cursor-pointer items-center gap-2.5 text-sm">
              <Checkbox
                checked={overdueOnly}
                onCheckedChange={(checked) => setOverdueOnly(Boolean(checked))}
              />
              <span>Hanya yang terlambat</span>
            </label>
          )}

          <div className="rounded-lg border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">Filter aktif</p>
            <p className="mt-0.5">{activeFilters.join(" · ")}</p>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <DialogClose disabled={isPending} render={<Button variant="outline">Batal</Button>} />

          <Button disabled={isPending} onClick={handleExport}>
            {isPending ? (
              <Spinner />
            ) : (
              <HugeiconsIcon icon={Download01Icon} size={16} strokeWidth={2} />
            )}
            {isPending ? "Menyiapkan file..." : "Unduh"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
