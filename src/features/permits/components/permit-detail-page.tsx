import { useQuery } from "@tanstack/react-query";
import { getRouteApi, useRouter } from "@tanstack/react-router";
import { HTTPError } from "ky";
import { useState, type ReactNode } from "react";
import { cn } from "cn";
import { Dot } from "@/components/shared/status-dot";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toErrorMessage } from "@/lib/utils/api";
import {
  APPROVAL_STAGE_LABELS,
  APPROVAL_STATUS_DOT,
  APPROVAL_STATUS_LABELS,
  OWNERSHIP_LABELS,
  PERMIT_STATUS_BADGE,
  PERMIT_STATUS_LABELS,
} from "../constants";
import { permitDetailQuery } from "../queries";
import type { PermitApprovalStep, PermitStatus, PlannedApprovalStep } from "../types";
import { formatBytes, formatPermitDateTime } from "../utils";
import { CancelPermitDialog } from "../components/cancel-permit-dialog";

type Step = PlannedApprovalStep | PermitApprovalStep;

const PermitStatusBadge = ({ status }: { status: PermitStatus }) => (
  <Badge variant={PERMIT_STATUS_BADGE[status]}>{PERMIT_STATUS_LABELS[status]}</Badge>
);

const describe = (step: Step) => {
  const names = step.approvers.map((approver) => approver.full_name);

  if (step.status === "SKIPPED") return "Dilewati";

  if (step.stage === "HR") return null;

  if (names.length === 0) {
    return step.status === "PENDING"
      ? "Tanpa atasan; hanya dapat diselesaikan lewat override admin."
      : null;
  }

  return names.length > 1 ? `${names.join(" atau ")} (salah satu cukup menyetujui)` : names[0];
};

export const ApprovalFlow = ({ steps }: { steps: Step[] }) => (
  <ol className="flex flex-col gap-3 rounded-lg bg-muted/40 p-3">
    {steps.map((step) => {
      const decidedAt = "decided_at" in step ? step.decided_at : null;
      const decidedBy = "decided_by" in step ? step.decided_by : null;
      const isOverride = "is_override" in step && step.is_override;
      const detail = describe(step);

      return (
        <li key={step.step_no} className="flex items-start gap-3">
          <Dot
            active
            className={cn(
              "ml-0 mt-1.5 size-2.5 animate-none",
              "after:hidden",
              APPROVAL_STATUS_DOT[step.status],
            )}
          />

          <div className="min-w-0 text-xs">
            <p className="font-medium">
              {APPROVAL_STAGE_LABELS[step.stage]}

              <span className="ms-2 font-normal text-muted-foreground">
                {APPROVAL_STATUS_LABELS[step.status]}
              </span>

              {isOverride && (
                <span className="ms-2 font-normal text-destructive">(override admin)</span>
              )}
            </p>

            {detail && <p className="text-muted-foreground">{detail}</p>}

            {step.note && <p className="text-muted-foreground">{step.note}</p>}

            {decidedAt && (
              <p className="text-muted-foreground">
                {decidedBy ? `${decidedBy}, ` : ""}
                {formatPermitDateTime(decidedAt)}
              </p>
            )}
          </div>
        </li>
      );
    })}
  </ol>
);

const routeApi = getRouteApi("/_authenticated/permits/$permitId");

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:p-5">
    <h2 className="text-sm font-semibold">{title}</h2>
    {children}
  </section>
);

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-w-0 flex-col gap-0.5">
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="text-sm wrap-break-word">{children}</dd>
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 p-10 text-sm text-muted-foreground">
        <Spinner />
        Memuat izin...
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

        <Button variant="outline" className="self-start" onClick={() => router.history.back()}>
          Kembali
        </Button>
      </div>
    );
  }

  const goods = permit.goods;
  const hasVehicle = Boolean(goods?.vehicle_plate_no);

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-3xl flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Button
            variant="ghost"
            size="sm"
            className="-ms-2 mb-1"
            onClick={() => router.history.back()}
          >
            Kembali
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-semibold tracking-tight tabular-nums">
              {permit.permit_no}
            </h1>
            <PermitStatusBadge status={permit.status} />
          </div>

          <p className="text-sm text-muted-foreground">
            Diajukan {formatPermitDateTime(permit.created_at)}
            {permit.created_by?.full_name ? ` oleh ${permit.created_by.full_name}` : ""}
          </p>
        </div>

        {permit.can_cancel && (
          <Button variant="destructive" className="w-full sm:w-auto" onClick={openCancelDialog}>
            Batalkan izin
          </Button>
        )}
      </div>

      <Section title="Pemohon dan waktu">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Pemohon">{permit.requester?.full_name ?? "-"}</Field>

          <Field label="NIK">{permit.requester?.employee_number ?? "-"}</Field>

          <Field label="Departemen">{permit.department?.name ?? "-"}</Field>

          <Field label="Keperluan">{permit.purpose}</Field>

          <Field label="Waktu keluar">{formatPermitDateTime(permit.planned_out_at)}</Field>

          <Field label="Waktu kembali">
            {permit.planned_return_at
              ? formatPermitDateTime(permit.planned_return_at)
              : "Tidak kembali"}
          </Field>
        </dl>
      </Section>

      <Section title="Barang">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Kategori">
            {goods?.category ? (
              <span className="inline-flex items-center gap-2">
                <span
                  className="size-3 shrink-0 rounded-full border border-black/10"
                  style={{ backgroundColor: goods.category.color }}
                  aria-hidden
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

          {goods?.borrow_note && <Field label="Catatan peminjaman">{goods.borrow_note}</Field>}

          {hasVehicle && (
            <>
              <Field label="No. Pol">{goods?.vehicle_plate_no}</Field>

              <Field label="Driver">{goods?.vehicle_driver}</Field>
            </>
          )}
        </dl>

        {permit.items && permit.items.length > 0 && (
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-80 text-left text-xs">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  <th className="w-10 px-3 py-2 font-medium">No</th>
                  <th className="px-3 py-2 font-medium">Nama barang</th>
                  <th className="w-32 px-3 py-2 font-medium">Qty</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {permit.items.map((item, index) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2 tabular-nums text-muted-foreground">{index + 1}</td>
                    <td className="px-3 py-2">{item.item_name}</td>
                    <td className="px-3 py-2">{item.qty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      {permit.attachments && permit.attachments.length > 0 && (
        <Section title="Foto barang">
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {permit.attachments.map((attachment) => (
              <li key={attachment.id} className="min-w-0">
                <a
                  href={attachment.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col gap-1 focus-visible:outline-none"
                >
                  <img
                    src={attachment.url}
                    alt={attachment.original_name}
                    loading="lazy"
                    className="aspect-square w-full rounded-lg border object-cover"
                  />

                  <span className="truncate text-tiny text-muted-foreground">
                    {formatBytes(attachment.size_bytes)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {permit.approval_steps && permit.approval_steps.length > 0 && (
        <Section title="Riwayat persetujuan">
          <ApprovalFlow steps={permit.approval_steps} />
        </Section>
      )}

      <CancelPermitDialog
        key={`cancel-permit-${cancelKey}`}
        open={isCancelOpen}
        onOpenChange={setIsCancelOpen}
        permit={permit}
      />
    </div>
  );
};
