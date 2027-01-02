import { ArrowLeft01Icon, RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import { getRouteApi, useRouter } from "@tanstack/react-router";
import { cn } from "cn";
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
import {
  CategoryLabel,
  DetailItem,
  DetailList,
  ItemsTable,
  PERMIT_COLUMN,
  PERMIT_GRID,
  PERMIT_PAGE,
} from "@/features/permits/components/permit-layout";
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
      <div className="mx-auto flex min-h-60 w-full max-w-7xl items-center justify-center gap-2.5 text-sm text-muted-foreground">
        <Spinner />
        <span>Memuat detail izin...</span>
      </div>
    );
  }

  if (error || !permit) {
    const notFound = error instanceof HTTPError && error.response.status === 404;

    return (
      <div className={PERMIT_PAGE}>
        <Alert variant="destructive">
          <AlertDescription>
            {notFound
              ? "Izin tidak ditemukan atau Anda tidak memiliki akses."
              : toErrorMessage(error)}
          </AlertDescription>
        </Alert>

        <Button variant="outline" className="self-start" onClick={handleBack}>
          <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />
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
    <main className={cn(PERMIT_PAGE, "pb-6")}>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-mono text-xl font-semibold tracking-tight tabular-nums">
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
          <Button variant="outline" onClick={handleBack}>
            <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />
            Kembali
          </Button>

          {permit.status === "PENDING" && (
            <Button
              variant="outline"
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
              iconOnly
            />
          )}

          {permit.can_cancel && (
            <Button variant="destructive" onClick={openCancelDialog}>
              Batalkan izin
            </Button>
          )}
        </div>
      </header>

      <div className={PERMIT_GRID}>
        <div className={PERMIT_COLUMN}>
          <FormSection
            step={1}
            title="Informasi Pengajuan"
            description="Detail pemohon, waktu keluar, dan keperluan."
          >
            <DetailList>
              <DetailItem label="Pemohon">{permit.requester?.full_name ?? "-"}</DetailItem>
              <DetailItem label="NIK">{permit.requester?.employee_number ?? "-"}</DetailItem>
              <DetailItem label="Departemen">{permit.department?.name ?? "-"}</DetailItem>
              <DetailItem label="Waktu Keluar">
                {permit.planned_out_at
                  ? `${formatPermitDateTime(permit.planned_out_at)} WIB`
                  : "-"}
              </DetailItem>
              <DetailItem label="Waktu Kembali">
                {permit.planned_return_at
                  ? `${formatPermitDateTime(permit.planned_return_at)} WIB`
                  : "Tidak kembali"}
              </DetailItem>
              <DetailItem label="Keperluan" className="sm:col-span-2">
                {permit.purpose}
              </DetailItem>
            </DetailList>
          </FormSection>

          <FormSection
            step={2}
            title="Daftar Barang"
            description="Informasi kategori, kepemilikan, dan rincian barang."
          >
            <DetailList>
              <DetailItem label="Kategori Barang">
                {goods?.category ? (
                  <CategoryLabel name={goods.category.name} color={goods.category.color} />
                ) : (
                  "-"
                )}
              </DetailItem>
              <DetailItem label="Status Barang">
                {goods ? OWNERSHIP_LABELS[goods.ownership_status] : "-"}
              </DetailItem>
              {hasVehicle && (
                <>
                  <DetailItem label="No. Pol">
                    <span className="font-mono uppercase">{goods?.vehicle_plate_no}</span>
                  </DetailItem>
                  <DetailItem label="Driver">{goods?.vehicle_driver || "-"}</DetailItem>
                </>
              )}
              {goods?.borrow_note && (
                <DetailItem label="Catatan Peminjaman" className="sm:col-span-2">
                  {goods.borrow_note}
                </DetailItem>
              )}
            </DetailList>

            <ItemsTable
              items={items.map((item) => ({ key: item.id, name: item.item_name, qty: item.qty }))}
            />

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

        <aside className={PERMIT_COLUMN}>
          {approvalSteps.length > 0 && (
            <FormSection step={3} title="Persetujuan" description="Alur dan penyetuju.">
              <ApprovalFlow steps={approvalSteps} />
            </FormSection>
          )}

          {permit.verify_token && (
            <FormSection
              step={approvalSteps.length > 0 ? 4 : 3}
              title="QR Code"
              description="Pindai kode untuk membuka halaman verifikasi."
            >
              <PermitQr token={permit.verify_token} />
            </FormSection>
          )}
        </aside>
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
