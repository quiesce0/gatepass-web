import { ArrowRight01Icon, Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type ReactNode, useId } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPermitDateTime } from "@/features/permits/utils";
import type { ApprovalCardProps } from "../types";

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="min-w-0 space-y-0.5">
    <dt className="text-tiny text-muted-foreground">{label}</dt>
    <dd className="text-xsm font-medium wrap-break-word tabular-nums">{children}</dd>
  </div>
);

export const ApprovalCard = ({
  permit,
  stepNo,
  isPending,
  onOpen,
  onSubmit,
}: ApprovalCardProps) => {
  const titleId = useId();
  const category = permit.goods?.category;
  const hasDecision = stepNo !== undefined;

  const vehiclePlateNo = permit.goods?.vehicle_plate_no;
  const vehicleDriver = permit.goods?.vehicle_driver;
  const showVehicle = Boolean(category?.requires_vehicle || vehiclePlateNo || vehicleDriver);

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={isPending}
      className="group relative flex h-full flex-col gap-2.5 border-r border-b border-border/60 px-3 py-4"
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 id={titleId} className="text-sm font-semibold">
            <button
              type="button"
              onClick={() => onOpen(permit)}
              className="block w-full cursor-pointer truncate text-left outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
            >
              {permit.requester?.full_name ?? "-"}
              <span className="sr-only">, buka detail izin {permit.permit_no}</span>
            </button>
          </h3>
          <p className="truncate text-tiny leading-4 text-muted-foreground">
            {[permit.requester?.employee_number, permit.department?.name]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="flex items-center gap-1">
            {hasDecision && (
              <>
                <Badge
                  variant={stepNo === 1 ? "default" : "outline"}
                  className={stepNo === 2 ? "text-muted-foreground line-through" : undefined}
                >
                  Atasan
                  {stepNo === 2 && <span className="sr-only"> (selesai)</span>}
                </Badge>
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={12}
                  className="text-muted-foreground"
                  aria-hidden
                />
                <Badge
                  variant={stepNo === 2 ? "default" : "outline"}
                  className={stepNo === 1 ? "text-muted-foreground" : undefined}
                >
                  Personalia
                </Badge>
              </>
            )}
          </div>
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            size={16}
            strokeWidth={1.8}
            className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground"
            aria-hidden
          />
        </div>
      </header>

      <div className="flex items-center justify-between gap-3 text-xsm">
        <p className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
          {category && (
            <>
              <span
                className="size-2 shrink-0 rounded-full border border-black/10"
                style={{ backgroundColor: category.color }}
                aria-hidden
              />
              <span className="truncate">{category.name}</span>
            </>
          )}
        </p>
        {permit.goods?.items_count !== undefined && (
          <p className="shrink-0 font-medium tabular-nums">{permit.goods.items_count} barang</p>
        )}
      </div>

      <div className="divide-y divide-border rounded-md border border-border">
        <div className="space-y-0.5 px-3 py-2">
          <p className="text-tiny text-muted-foreground">Keperluan</p>
          <p className="line-clamp-2 text-xsm font-medium">{permit.purpose || "-"}</p>
        </div>

        <dl className="grid grid-cols-2 divide-x divide-border">
          <div className="px-3 py-2">
            <Field label="Waktu keluar">{formatPermitDateTime(permit.planned_out_at)}</Field>
          </div>
          {permit.planned_return_at && (
            <div className="px-3 py-2">
              <Field label="Waktu kembali">{formatPermitDateTime(permit.planned_return_at)}</Field>
            </div>
          )}
        </dl>

        {showVehicle && (
          <dl className="grid grid-cols-2 divide-x divide-border">
            <div className="px-3 py-2">
              <Field label="Nomor kendaraan">{vehiclePlateNo || "-"}</Field>
            </div>
            <div className="px-3 py-2">
              <Field label="Pengemudi">{vehicleDriver || "-"}</Field>
            </div>
          </dl>
        )}
      </div>

      <footer className="mt-auto space-y-2">
        <p className="text-tiny text-muted-foreground">
          {permit.permit_no}, diajukan {formatPermitDateTime(permit.created_at)}
        </p>
        <div data-slot="card-actions" className="relative z-10 grid grid-cols-2 gap-2">
          <Button
            size="sm"
            variant="destructive"
            disabled={isPending || !hasDecision}
            onClick={() => onSubmit(permit, "reject")}
          >
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} aria-hidden />
            Tolak
          </Button>
          <Button
            size="sm"
            disabled={isPending || !hasDecision}
            onClick={() => onSubmit(permit, "approve")}
          >
            <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} aria-hidden />
            Setujui
          </Button>
        </div>
      </footer>
    </article>
  );
};
