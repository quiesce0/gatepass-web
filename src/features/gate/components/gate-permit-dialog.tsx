import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { formatPermitDateTime } from "@/features/permits/utils";
import { ACTION_LABELS, LOG_LABELS } from "../constants";
import type { GatePermitDialogProps } from "../types";
import { GatePhoto } from "./gate-photo";

export const GatePermitDialog = ({
  permit,
  isPending,
  onClose,
  onRecord,
}: GatePermitDialogProps) => (
  <Dialog
    open={permit !== null}
    onOpenChange={(open) => {
      if (!open && !isPending) onClose();
    }}
  >
    <DialogContent className="max-h-[90svh] overflow-y-auto">
      {permit && (
        <>
          <DialogHeader>
            <DialogTitle className="font-mono">{permit.permit_no}</DialogTitle>
            <DialogDescription>
              {[
                permit.requester?.full_name,
                permit.requester?.employee_number,
                permit.department?.name,
              ]
                .filter(Boolean)
                .join(" · ")}
            </DialogDescription>
          </DialogHeader>

          {permit.gate.message && (
            <Alert variant="destructive">
              <AlertDescription>{permit.gate.message}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col gap-2 text-sm">
            <p>{permit.purpose}</p>
            <p className="text-muted-foreground">
              Keluar {formatPermitDateTime(permit.planned_out_at)}
              {permit.planned_return_at &&
                ` · Kembali ${formatPermitDateTime(permit.planned_return_at)}`}
            </p>
            {permit.goods?.category && <p className="font-medium">{permit.goods.category.name}</p>}
            {permit.goods?.vehicle_plate_no && (
              <p>
                {permit.goods.vehicle_plate_no} · {permit.goods.vehicle_driver}
              </p>
            )}
            {permit.items.length > 0 && (
              <ul className="divide-y rounded-md border">
                {permit.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3 p-2">
                    <span className="min-w-0 break-words">{item.item_name}</span>
                    <span className="shrink-0 font-medium">{item.qty}</span>
                  </li>
                ))}
              </ul>
            )}
            {permit.attachments.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {permit.attachments.map((attachment) => (
                  <GatePhoto
                    key={attachment.id}
                    permitId={permit.id}
                    attachmentId={attachment.id}
                    name={attachment.original_name}
                  />
                ))}
              </div>
            )}
            {permit.logs.map((log) => (
              <p key={log.direction} className="text-muted-foreground">
                {LOG_LABELS[log.direction]} {formatPermitDateTime(log.logged_at)} oleh{" "}
                {log.officer ?? "-"}
              </p>
            ))}
          </div>

          <DialogFooter>
            <DialogClose disabled={isPending} render={<Button variant="outline">Tutup</Button>} />
            {permit.gate.action && (
              <Button disabled={isPending} onClick={() => onRecord(permit)}>
                {isPending ? "Memproses..." : ACTION_LABELS[permit.gate.action]}
              </Button>
            )}
          </DialogFooter>
        </>
      )}
    </DialogContent>
  </Dialog>
);
