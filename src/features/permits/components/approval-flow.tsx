import { cn } from "cn";
import { APPROVAL_STAGE_LABELS, APPROVAL_STATUS_LABELS } from "../constants";
import type { ApprovalStatus, PermitApprovalStep, PlannedApprovalStep } from "../types";
import { formatDateTime } from "../utils";

type Step = PlannedApprovalStep | PermitApprovalStep;

const DOT_CLASS: Record<ApprovalStatus, string> = {
  APPROVED: "bg-emerald-500",
  PENDING: "bg-amber-500",
  REJECTED: "bg-destructive",
  WAITING: "bg-muted-foreground/40",
  SKIPPED: "bg-muted-foreground/40",
  CANCELLED: "bg-muted-foreground/40",
};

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
          <span
            className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", DOT_CLASS[step.status])}
            aria-hidden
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
                {formatDateTime(decidedAt)}
              </p>
            )}
          </div>
        </li>
      );
    })}
  </ol>
);
