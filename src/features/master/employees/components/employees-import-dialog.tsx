import { Download01Icon, File01Icon, Upload01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { useRef, useState } from "react";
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
  const { data: options } = useQuery(employeeOptionsQuery());
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<EmployeeImportResult | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState<string[]>([]);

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
    setServerErrors([]);

    if (!/\.xlsx$/i.test(selected.name)) {
      setFile(null);
      setResult({ ok: false, message: "Format file harus .xlsx." });

      return;
    }

    setIsParsing(true);
    setFile(selected);

    const parsed = await parseEmployeeFile(selected, departments);

    setResult(parsed);
    setIsParsing(false);
  };

  const resetFile = () => {
    setFile(null);
    setResult(null);
    setServerErrors([]);
  };

  const handleDownloadTemplate = () => {
    void downloadEmployeeTemplate(departments.map((department) => department.name));
  };

  const handleSubmit = async () => {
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
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => {
                  const selected = e.target.files?.[0];

                  e.target.value = "";

                  if (selected) void processFile(selected);
                }}
              />

              <button
                type="button"
                disabled={isBusy}
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);

                  const dropped = e.dataTransfer.files[0];

                  if (dropped) void processFile(dropped);
                }}
                className={cn(
                  "flex h-48 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 text-center transition-colors",
                  "hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  "disabled:pointer-events-none disabled:opacity-60",
                  isDragging && "border-primary bg-muted/50",
                )}
              >
                {isParsing ? (
                  <Spinner />
                ) : (
                  <HugeiconsIcon
                    icon={Upload01Icon}
                    strokeWidth={1.5}
                    size={32}
                    className="text-muted-foreground"
                  />
                )}

                <div className="gap-0.5 flex flex-col">
                  <span className="text-sm font-medium">
                    {isParsing ? "Membaca file..." : "Tarik file ke sini atau klik untuk memilih"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Format .xlsx, maksimal {EMPLOYEE_IMPORT_MAX_ROWS} baris
                  </span>
                </div>
              </button>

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
                    onClick={resetFile}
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
