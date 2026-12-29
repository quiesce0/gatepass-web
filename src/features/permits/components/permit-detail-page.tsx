import { ArrowLeft01Icon, LinkSquare02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery } from "@tanstack/react-query";
import { getRouteApi, useRouter } from "@tanstack/react-router";
import { HTTPError } from "ky";
import { useState, type ReactNode } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toErrorMessage } from "@/lib/utils/api";
import { OWNERSHIP_LABELS } from "../constants";
import { permitDetailQuery } from "../queries";
import { formatBytes, formatPermitDateTime } from "../utils";
import { ApprovalFlow } from "./approval-flow";
import { CancelPermitDialog } from "./cancel-permit-dialog";
import { PermitStatusBadge } from "./permit-status-badge";
import { PermitQr } from "./permit-qr";

const routeApi = getRouteApi("/_authenticated/permits/$permitId");

const Section = ({
  title,
  badge,
  children,
}: {
  title: string;
  badge?: ReactNode;
  children: ReactNode;
}) => (
  <section className="flex flex-col gap-3.5 rounded-xl border bg-card p-4 shadow-xs sm:p-5">
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-sm font-semibold tracking-tight text-foreground">{title}</h2>
      {badge}
    </div>
    {children}
  </section>
);

const Field = ({
  label,
  fullWidth,
  children,
}: {
  label: string;
  fullWidth?: boolean;
  children: ReactNode;
}) => (
  <div
    className={
      fullWidth ? "flex min-w-0 flex-col gap-1 sm:col-span-2" : "flex min-w-0 flex-col gap-1"
    }
  >
    <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
    <dd className="text-sm font-medium text-foreground wrap-break-word">{children}</dd>
  </div>
);

export const PermitDetailPage = () => {
  const { permitId } = routeApi.useParams();
  const router = useRouter();

  const { data: permit, isLoading, error } = useQuery(permitDetailQuery(permitId));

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
      <div className="mx-auto flex min-h-60 w-full max-w-3xl items-center justify-center gap-2.5 text-sm text-muted-foreground">
        <Spinner />
        <span>Memuat detail izin...</span>
      </div>
    );
  }

  if (error || !permit) {
    const notFound = error instanceof HTTPError && error.response.status === 404;

    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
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
    <div className="mx-auto flex w-full min-w-0 max-w-3xl flex-col gap-5 pb-6">
      <header className="flex flex-col gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="-ms-2.5 self-start text-muted-foreground hover:text-foreground"
          onClick={handleBack}
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} strokeWidth={2} />
          Kembali
        </Button>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-semibold tracking-tight tabular-nums text-foreground">
                {permit.permit_no}
              </h1>
              <PermitStatusBadge status={permit.status} />
            </div>

            <p className="text-xs text-muted-foreground sm:text-sm">
              Diajukan{" "}
              <time dateTime={permit.created_at} className="tabular-nums">
                {formatPermitDateTime(permit.created_at)}
              </time>
              {permit.created_by?.full_name ? ` oleh ${permit.created_by.full_name}` : ""}
            </p>
          </div>

          {permit.can_cancel && (
            <Button
              variant="destructive"
              size="sm"
              className="w-full shrink-0 sm:w-auto"
              onClick={openCancelDialog}
            >
              Batalkan izin
            </Button>
          )}
        </div>
      </header>

      <Section title="Pemohon & Waktu">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          <Field label="Pemohon">{permit.requester?.full_name ?? "-"}</Field>

          <Field label="NIK">
            <span className="tabular-nums">{permit.requester?.employee_number ?? "-"}</span>
          </Field>

          <Field label="Departemen">{permit.department?.name ?? "-"}</Field>

          <Field label="Waktu keluar">
            <time dateTime={permit.planned_out_at} className="tabular-nums">
              {formatPermitDateTime(permit.planned_out_at)}
            </time>
          </Field>

          <Field label="Waktu kembali">
            {permit.planned_return_at ? (
              <time dateTime={permit.planned_return_at} className="tabular-nums">
                {formatPermitDateTime(permit.planned_return_at)}
              </time>
            ) : (
              <span className="text-muted-foreground">Tidak kembali</span>
            )}
          </Field>

          <Field label="Keperluan" fullWidth>
            <span className="font-normal leading-relaxed whitespace-pre-wrap">
              {permit.purpose}
            </span>
          </Field>
        </dl>
      </Section>

      <Section
        title="Barang"
        badge={
          items.length > 0 && (
            <span className="text-xs font-medium tabular-nums text-muted-foreground">
              {items.length} item
            </span>
          )
        }
      >
        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          <Field label="Kategori">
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
          </Field>

          <Field label="Status barang">
            {goods ? OWNERSHIP_LABELS[goods.ownership_status] : "-"}
          </Field>

          {hasVehicle && (
            <>
              <Field label="No. Pol">
                <span className="font-mono uppercase">{goods?.vehicle_plate_no}</span>
              </Field>

              <Field label="Driver">{goods?.vehicle_driver || "-"}</Field>
            </>
          )}

          {goods?.borrow_note && (
            <Field label="Catatan peminjaman" fullWidth>
              <span className="font-normal leading-relaxed whitespace-pre-wrap text-muted-foreground">
                {goods.borrow_note}
              </span>
            </Field>
          )}
        </dl>

        {items.length > 0 && (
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
        )}
      </Section>

      {attachments.length > 0 && (
        <Section
          title="Foto barang"
          badge={
            <span className="text-xs font-medium tabular-nums text-muted-foreground">
              {attachments.length} foto
            </span>
          }
        >
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {attachments.map((attachment) => (
              <li key={attachment.id} className="min-w-0">
                <a
                  href={attachment.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col gap-1.5 rounded-lg border bg-background/20 p-1.5 transition-colors hover:border-border/80 hover:bg-muted/30 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <div className="flex aspect-square items-center justify-center overflow-hidden rounded-md bg-muted/40">
                    <img
                      src={attachment.url}
                      alt={attachment.original_name}
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>

                  <div className="flex min-w-0 items-center gap-1.5 px-1">
                    <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
                      {attachment.original_name}
                    </span>
                    <HugeiconsIcon
                      icon={LinkSquare02Icon}
                      size={14}
                      strokeWidth={1.8}
                      className="shrink-0 text-muted-foreground"
                    />
                  </div>

                  <span className="px-1 text-tiny tabular-nums text-muted-foreground">
                    {formatBytes(attachment.size_bytes)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {approvalSteps.length > 0 && (
        <Section title="Riwayat persetujuan">
          <ApprovalFlow steps={approvalSteps} />
        </Section>
      )}

      {permit.verify_token && <PermitQr token={permit.verify_token} />}

      <CancelPermitDialog
        key={`cancel-permit-${cancelKey}`}
        open={isCancelOpen}
        onOpenChange={setIsCancelOpen}
        permit={permit}
      />
    </div>
  );
};
