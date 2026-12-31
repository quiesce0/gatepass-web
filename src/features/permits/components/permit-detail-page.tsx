import { ArrowLeft01Icon, RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import { getRouteApi, useRouter } from "@tanstack/react-router";
import { HTTPError } from "ky";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { GatePhoto } from "@/features/gate/components/gate-photo";
import { OWNERSHIP_LABELS } from "@/features/permits/constants";
import { ApprovalFlow } from "@/features/permits/components/approval-flow";
import { FormSection } from "@/features/permits/components/form-fields";
import { PermitStatusBadge } from "@/features/permits/components/permit-status-badge";
import { formatPermitDateTime } from "@/features/permits/utils";
import { toErrorMessage } from "@/lib/utils/api";
import { permitDetailQuery } from "../queries";
import { usePermitMutations } from "../hooks/use-permit-mutations";
import { CancelPermitDialog } from "./cancel-permit-dialog";
import { PermitQr } from "./permit-qr";
import { PrintPermitButton } from "./print-permit-button";

const routeApi = getRouteApi("/_authenticated/permits/$permitId");

export const PermitDetailPage = () => {
  const { permitId } = routeApi.useParams();
  const router = useRouter();

  const {
    data: permit,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery(permitDetailQuery(permitId));
  const { resendEmail } = usePermitMutations();

  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [cancelKey, setCancelKey] = useState(0);

  const openCancelDialog = () => {
    setCancelKey((key) => key + 1);
    setIsCancelOpen(true);
  };

  const handleBack = () => {
    router.history.back();
  };

  if (isLoading) {
    return (
      <div className="mx-auto flex min-h-60 w-full max-w-5xl items-center justify-center gap-2.5 text-sm text-muted-foreground">
        <Spinner />
        <span>Memuat detail izin...</span>
      </div>
    );
  }

  if (error || !permit) {
    const notFound = error instanceof HTTPError && error.response.status === 404;

    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
        <Alert variant="destructive">
          <AlertDescription>
            {notFound
              ? "Izin tidak ditemukan atau Anda tidak memiliki akses."
              : toErrorMessage(error)}
          </AlertDescription>
        </Alert>

        <Button variant="outline" size="sm" className="self-start" onClick={handleBack}>
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} strokeWidth={2} />
          Kembali
        </Button>
      </div>
    );
  }

  const goods = permit.goods;
  const hasVehicle = Boolean(goods?.vehicle_plate_no);
  const items = permit.items ?? [];
  const attachments = permit.attachments ?? [];
  const approvalSteps = permit.approval_steps ?? [];

  return (
    <main className="flex w-full min-w-0 flex-col gap-4 pb-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-mono text-xl font-semibold tracking-tight text-foreground tabular-nums">
              {permit.permit_no}
            </h1>

            <PermitStatusBadge status={permit.status} />

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Refresh detail izin"
                    disabled={isFetching}
                    onClick={() => refetch()}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <HugeiconsIcon
                      icon={RefreshIcon}
                      strokeWidth={2}
                      className={isFetching ? "animate-spin" : undefined}
                    />
                  </Button>
                }
              />
              <TooltipContent side="top">Perbarui data</TooltipContent>
            </Tooltip>
          </div>

          <p className="text-xs text-muted-foreground sm:text-sm">
            Diajukan{" "}
            <time dateTime={permit.created_at} className="tabular-nums">
              {formatPermitDateTime(permit.created_at)}
            </time>
            {permit.created_by?.full_name ? ` oleh ${permit.created_by.full_name}` : ""}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleBack}>
            <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />
            Kembali
          </Button>

          {permit.status === "PENDING" && (
            <Button
              variant="outline"
              size="sm"
              disabled={resendEmail.isPending}
              onClick={() => resendEmail.mutate(permit.id)}
            >
              {resendEmail.isPending ? "Mengirim..." : "Kirim Ulang Email"}
            </Button>
          )}

          {permit.verify_token && (
            <PrintPermitButton
              permitId={permit.id}
              token={permit.verify_token}
              permitNo={permit.permit_no}
              variant="outline"
            />
          )}
          {permit.can_cancel && (
            <Button variant="destructive" size="sm" onClick={openCancelDialog}>
              Batalkan izin
            </Button>
          )}
        </div>
      </header>

      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <FormSection
            step={1}
            title="Pemohon & Waktu"
            description="Informasi pemohon dan jadwal izin."
          >
            <dl className="grid min-w-0 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Pemohon</dt>
                <dd className="text-sm font-medium wrap-break-word">
                  {permit.requester?.full_name ?? "-"}
                </dd>
              </div>

              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">NIK</dt>
                <dd className="text-sm font-medium tabular-nums">
                  {permit.requester?.employee_number ?? "-"}
                </dd>
              </div>

              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Departemen</dt>
                <dd className="text-sm font-medium">{permit.department?.name ?? "-"}</dd>
              </div>

              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Waktu keluar</dt>
                <dd className="text-sm font-medium tabular-nums">
                  {formatPermitDateTime(permit.planned_out_at)}
                </dd>
              </div>

              {permit.planned_return_at && (
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Waktu kembali</dt>
                  <dd className="text-sm font-medium tabular-nums">
                    {formatPermitDateTime(permit.planned_return_at)}
                  </dd>
                </div>
              )}

              <div className="min-w-0 sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Keperluan</dt>
                <dd className="text-sm font-medium leading-relaxed whitespace-pre-wrap">
                  {permit.purpose}
                </dd>
              </div>
            </dl>
          </FormSection>

          <FormSection
            step={2}
            title="Barang"
            description="Informasi kategori, kepemilikan, dan rincian barang."
          >
            <dl className="grid min-w-0 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Kategori</dt>
                <dd className="text-sm font-medium">
                  {goods?.category ? (
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="size-2.5 shrink-0 rounded-full ring-1 ring-border"
                        style={{ backgroundColor: goods.category.color }}
                        aria-hidden="true"
                      />
                      {goods.category.name}
                    </span>
                  ) : (
                    "-"
                  )}
                </dd>
              </div>

              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Status barang</dt>
                <dd className="text-sm font-medium">
                  {goods ? OWNERSHIP_LABELS[goods.ownership_status] : "-"}
                </dd>
              </div>

              {hasVehicle && (
                <>
                  <div className="min-w-0">
                    <dt className="text-xs text-muted-foreground">No. Pol</dt>
                    <dd className="font-mono text-sm font-medium uppercase">
                      {goods?.vehicle_plate_no}
                    </dd>
                  </div>

                  <div className="min-w-0">
                    <dt className="text-xs text-muted-foreground">Driver</dt>
                    <dd className="text-sm font-medium">{goods?.vehicle_driver || "-"}</dd>
                  </div>
                </>
              )}

              {goods?.borrow_note && (
                <div className="min-w-0 sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">Catatan peminjaman</dt>
                  <dd className="text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">
                    {goods.borrow_note}
                  </dd>
                </div>
              )}
            </dl>

            {items.length > 0 ? (
              <div className="overflow-hidden rounded-lg border bg-background/20">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-80 text-left text-xs">
                    <thead className="border-b bg-muted/40 text-muted-foreground">
                      <tr>
                        <th className="w-11 px-3.5 py-2.5 font-medium">No</th>
                        <th className="px-3.5 py-2.5 font-medium">Nama barang</th>
                        <th className="w-28 px-3.5 py-2.5 text-right font-medium">Qty</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-border/60">
                      {items.map((item, index) => (
                        <tr key={item.id} className="transition-colors hover:bg-muted/30">
                          <td className="px-3.5 py-2.5 tabular-nums text-muted-foreground">
                            {index + 1}
                          </td>
                          <td className="px-3.5 py-2.5 font-medium text-foreground">
                            {item.item_name}
                          </td>
                          <td className="px-3.5 py-2.5 text-right tabular-nums text-foreground">
                            {item.qty}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Tidak ada rincian barang.</p>
            )}

            {attachments.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-medium text-muted-foreground">Foto barang</h3>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {attachments.length} foto
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {attachments.map((attachment) => (
                    <GatePhoto
                      key={attachment.id}
                      permitId={permit.id}
                      attachmentId={attachment.id}
                      name={attachment.original_name}
                    />
                  ))}
                </div>
              </div>
            )}
          </FormSection>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          {approvalSteps.length > 0 && (
            <FormSection
              step={3}
              title="Riwayat persetujuan"
              description="Alur dan pihak yang menyetujui izin."
            >
              <ApprovalFlow steps={approvalSteps} />
            </FormSection>
          )}

          {permit.verify_token && (
            <FormSection
              step={4}
              title="QR Code"
              description="Pindai kode untuk membuka halaman verifikasi."
            >
              <PermitQr token={permit.verify_token} />
            </FormSection>
          )}
        </div>
      </div>

      <CancelPermitDialog
        key={`cancel-permit-${cancelKey}`}
        open={isCancelOpen}
        onOpenChange={setIsCancelOpen}
        permit={permit}
      />
    </main>
  );
};
