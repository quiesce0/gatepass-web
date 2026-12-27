import { Download01Icon, File01Icon, Upload01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { useRef, useState, type DragEvent } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { toErrorMessages } from "@/lib/utils/api";
import { EMPLOYEE_IMPORT_MAX_ROWS } from "../constants";
import { downloadEmployeeTemplate, parseEmployeeFile } from "../excel";
import { employeeOptionsQuery } from "../queries";
import type { EmployeeImportDialogProps, EmployeeImportResult } from "../types";

export const EmployeeImportDialog = ({
  open,
  onOpenChange,
  onConfirm,
}: EmployeeImportDialogProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: options } = useQuery(employeeOptionsQuery());

  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<EmployeeImportResult | null>(null);
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const departments = (options?.departments ?? []).filter((department) => department.is_active);

  const rows = result?.ok ? result.rows : [];
  const invalidCount = rows.filter((row) => row.errors.length > 0).length;
  const validCount = rows.length - invalidCount;
  const canSubmit = rows.length > 0 && invalidCount === 0;
  const isBusy = isParsing || isSubmitting;
  const hasPreview = result?.ok === true;

  const handleOpenChange = (next: boolean) => {
    if (!next && isSubmitting) return;

    onOpenChange(next);
  };

  const processFile = async (selected: File) => {
    if (isBusy) return;

    setServerErrors([]);

    if (!/\.xlsx$/i.test(selected.name)) {
      setFile(null);
      setResult({
        ok: false,
        message: "Format file harus .xlsx.",
      });
      return;
    }

    setIsParsing(true);
    setFile(selected);

    try {
      const parsed = await parseEmployeeFile(selected, departments);
      setResult(parsed);
    } finally {
      setIsParsing(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];

    event.target.value = "";

    if (selected) {
      void processFile(selected);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    if (isBusy) return;

    const selected = event.dataTransfer.files[0];

    if (selected) {
      void processFile(selected);
    }
  };

  const handleResetFile = () => {
    setFile(null);
    setResult(null);
    setServerErrors([]);
  };

  const handleDownloadTemplate = () => {
    void downloadEmployeeTemplate(departments.map((department) => department.name));
  };

  const handleSubmit = async () => {
    if (!canSubmit || isBusy) return;

    setServerErrors([]);
    setIsSubmitting(true);

    try {
      await onConfirm(rows);
      onOpenChange(false);
    } catch (error) {
      setServerErrors(toErrorMessages(error, 20));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent size={hasPreview ? "full" : "lg"}>
        <DialogHeader>
          <DialogTitle>Impor karyawan dari Excel</DialogTitle>

          <DialogDescription>
            {hasPreview
              ? "Periksa hasil validasi sebelum data diimpor."
              : "Unduh template, isi datanya, lalu unggah kembali file Excel."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-w-0 flex-col gap-4">
          {serverErrors.length > 0 && (
            <Alert variant="destructive" aria-live="polite">
              <AlertDescription>
                {serverErrors.length === 1 ? (
                  serverErrors[0]
                ) : (
                  <div className="flex flex-col gap-1">
                    <p>Impor dibatalkan. Perbaiki masalah berikut lalu unggah ulang:</p>

                    <ul className="max-h-40 list-disc overflow-y-auto ps-4">
                      {serverErrors.map((message) => (
                        <li key={message}>{message}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}

          {result && !result.ok && (
            <Alert variant="destructive" aria-live="polite">
              <AlertDescription>{result.message}</AlertDescription>
            </Alert>
          )}

          {!hasPreview && (
            <>
              <input
                ref={inputRef}
                type="file"
                accept=".xlsx"
                className="hidden"
                tabIndex={-1}
                disabled={isBusy}
                onChange={handleFileChange}
              />

              <div
                role="button"
                tabIndex={isBusy ? -1 : 0}
                aria-label="Pilih atau seret file Excel untuk diimpor"
                aria-disabled={isBusy}
                onClick={() => {
                  if (!isBusy) inputRef.current?.click();
                }}
                onKeyDown={(event) => {
                  if (!isBusy && (event.key === "Enter" || event.key === " ")) {
                    event.preventDefault();
                    inputRef.current?.click();
                  }
                }}
                onDragOver={(event) => {
                  event.preventDefault();

                  if (!isBusy) setIsDragging(true);
                }}
                onDragLeave={(event) => {
                  event.preventDefault();
                  setIsDragging(false);
                }}
                onDrop={handleDrop}
                className={cn(
                  "flex min-h-48 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition-colors",
                  "focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-muted-foreground/50 hover:border-muted-foreground/75 hover:bg-muted/30",
                  isBusy && "pointer-events-none cursor-not-allowed opacity-60",
                )}
              >
                <div className="flex size-10 items-center justify-center rounded-full bg-foreground/5 text-muted-foreground">
                  {isParsing ? (
                    <Spinner />
                  ) : (
                    <HugeiconsIcon icon={Upload01Icon} size={20} strokeWidth={1.75} />
                  )}
                </div>

                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    {isParsing ? "Membaca file..." : "Pilih atau seret file Excel ke sini"}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Format .xlsx · Maksimal {EMPLOYEE_IMPORT_MAX_ROWS} baris
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 rounded-lg border px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium">Belum punya template?</p>

                  <p className="text-xs text-muted-foreground">
                    Berisi format standar dan panduan pengisian.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto"
                  onClick={handleDownloadTemplate}
                  disabled={isBusy}
                >
                  <HugeiconsIcon icon={Download01Icon} strokeWidth={2} />
                  Unduh template
                </Button>
              </div>
            </>
          )}

          {hasPreview && (
            <>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-2">
                  <HugeiconsIcon
                    icon={File01Icon}
                    strokeWidth={2}
                    className="size-4 shrink-0 text-muted-foreground"
                  />

                  <span className="truncate text-sm font-medium">{file?.name}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="success">{validCount} valid</Badge>

                  {invalidCount > 0 && (
                    <Badge variant="destructive">{invalidCount} bermasalah</Badge>
                  )}

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isSubmitting}
                    onClick={handleResetFile}
                  >
                    Ganti file
                  </Button>
                </div>
              </div>

              {invalidCount > 0 && (
                <Alert variant="destructive" aria-live="polite">
                  <AlertDescription>
                    Perbaiki baris yang bermasalah pada file Excel, lalu unggah ulang. Impor hanya
                    dapat dilakukan jika semua baris valid.
                  </AlertDescription>
                </Alert>
              )}

              <div className="max-h-72 overflow-auto rounded-lg border">
                <table className="w-full min-w-170 text-left text-xs">
                  <thead className="sticky top-0 bg-muted text-muted-foreground">
                    <tr>
                      <th className="w-14 px-3 py-2 font-medium">Baris</th>
                      <th className="w-20 px-3 py-2 font-medium">NIK</th>
                      <th className="px-3 py-2 font-medium">Nama lengkap</th>
                      <th className="px-3 py-2 font-medium">Departemen</th>
                      <th className="w-24 px-3 py-2 font-medium">Level</th>
                      <th className="px-3 py-2 font-medium">NIK atasan</th>
                      <th className="px-3 py-2 font-medium">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y">
                    {rows.map((row) => {
                      const isInvalid = row.errors.length > 0;

                      return (
                        <tr
                          key={row.row}
                          className={cn("align-top", isInvalid && "bg-destructive/5")}
                        >
                          <td className="px-3 py-2 tabular-nums text-muted-foreground">
                            {row.row}
                          </td>

                          <td className="px-3 py-2 tabular-nums">{row.employee_number || "-"}</td>

                          <td className="px-3 py-2">{row.full_name || "-"}</td>

                          <td className="px-3 py-2">{row.department_name || "-"}</td>

                          <td className="px-3 py-2">{row.level_label || "-"}</td>

                          <td className="px-3 py-2 tabular-nums">
                            {row.approver_employee_numbers.join(", ") || "-"}
                          </td>

                          <td className="px-3 py-2">
                            {isInvalid ? (
                              <ul className="flex list-disc flex-col gap-0.5 ps-3.5 text-destructive">
                                {row.errors.map((error) => (
                                  <li key={error}>{error}</li>
                                ))}
                              </ul>
                            ) : (
                              <Badge variant="success">Valid</Badge>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <DialogClose disabled={isSubmitting} render={<Button variant="outline">Batal</Button>} />

          {hasPreview && (
            <Button type="button" disabled={!canSubmit || isBusy} onClick={handleSubmit}>
              {isSubmitting && <Spinner />}
              {isSubmitting ? "Mengimpor..." : `Impor ${validCount} karyawan`}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
