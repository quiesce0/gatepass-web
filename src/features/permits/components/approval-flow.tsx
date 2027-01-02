import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import {
  APPROVAL_ALTERNATIVE_APPROVER_LABEL,
  APPROVAL_EMPTY_DESCRIPTION,
  APPROVAL_EMPTY_TITLE,
  APPROVAL_NO_APPROVER_DESCRIPTION,
  APPROVAL_OVERRIDE_LABEL,
  APPROVAL_SKIPPED_DESCRIPTION,
  APPROVAL_STAGE_LABELS,
  APPROVAL_STATUS_BADGE,
  APPROVAL_STATUS_LABELS,
  APPROVAL_STEP_ICON,
  APPROVAL_STEP_ICON_CLASS,
  APPROVAL_STEP_LINE_CLASS,
} from "../constants";
import type { ApprovalFlowProps, ApprovalStep } from "../types";
import { formatPermitDateTime } from "../utils";

const getApproverSummary = (step: ApprovalStep) => {
  if (step.status === "SKIPPED") return APPROVAL_SKIPPED_DESCRIPTION;
  if (step.stage === "HR") return null;

  const decidedBy = "decided_by" in step ? step.decided_by : null;
  if (decidedBy) return decidedBy;

  if (!("approvers" in step) || !step.approvers) return null;

  const names = step.approvers.map((approver) => approver.full_name);

  if (names.length === 0) {
    return step.status === "PENDING" ? APPROVAL_NO_APPROVER_DESCRIPTION : null;
  }

  return names.length > 1
    ? `${names.join(" / ")} (${APPROVAL_ALTERNATIVE_APPROVER_LABEL})`
    : names[0];
};

const getDecidedAt = (step: ApprovalStep) => {
  return "decided_at" in step && step.decided_at ? step.decided_at : null;
};

export const ApprovalFlow = ({ steps }: ApprovalFlowProps) => {
  if (steps.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed bg-background/20 px-4 py-6 text-center">
        <p className="text-sm font-medium text-foreground">{APPROVAL_EMPTY_TITLE}</p>
        <p className="max-w-xs text-xs text-muted-foreground">{APPROVAL_EMPTY_DESCRIPTION}</p>
      </div>
    );
  }

  return (
    <ol className="flex flex-col gap-0 rounded-xl border bg-background/20 p-3.5 shadow-xs">
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const approverSummary = getApproverSummary(step);
        const decidedAt = getDecidedAt(step);
        const isOverride = "is_override" in step && step.is_override;
        const isSkipped = step.status === "SKIPPED";
        const hasSubContent = Boolean(approverSummary || decidedAt || step.note);

        return (
          <li
            key={step.step_no}
            className={cn(
              "relative flex gap-2.5",
              hasSubContent ? "items-start" : "items-center",
              !isLast && "pb-2.5",
            )}
          >
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-6 bottom-0 left-3 w-px -translate-x-1/2 transition-colors",
                  APPROVAL_STEP_LINE_CLASS[step.status],
                )}
              />
            )}

            <span
              className={cn(
                "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border ring-2 ring-card transition-all",
                APPROVAL_STEP_ICON_CLASS[step.status],
              )}
            >
              <HugeiconsIcon
                icon={APPROVAL_STEP_ICON[step.status]}
                size={12}
                strokeWidth={2.25}
              />
            </span>

            <div
              className={cn(
                "flex min-w-0 flex-1 flex-col gap-1",
                hasSubContent && "pt-0.5",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "text-xs font-semibold leading-none sm:text-xsm",
                    isSkipped ? "text-muted-foreground" : "text-foreground",
                  )}
                >
                  {APPROVAL_STAGE_LABELS[step.stage]}
                </span>

                <div className="flex shrink-0 items-center gap-1">
                  {isOverride && (
                    <Badge variant="destructive" size="sm">
                      {APPROVAL_OVERRIDE_LABEL}
                    </Badge>
                  )}

                  <Badge variant={APPROVAL_STATUS_BADGE[step.status]} size="sm">
                    {APPROVAL_STATUS_LABELS[step.status]}
                  </Badge>
                </div>
              </div>

              {(approverSummary || decidedAt) && (
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted-foreground">
                  {approverSummary && (
                    <span
                      className={cn(
                        decidedAt &&
                        step.stage !== "HR" &&
                        !isSkipped &&
                        "font-medium text-foreground/80",
                      )}
                    >
                      {approverSummary}
                    </span>
                  )}

                  {approverSummary && decidedAt && (
                    <span aria-hidden="true" className="text-border">
                      •
                    </span>
                  )}

                  {decidedAt && (
                    <time
                      dateTime={decidedAt}
                      className="text-tiny tabular-nums text-muted-foreground/80"
                    >
                      {formatPermitDateTime(decidedAt)}
                    </time>
                  )}
                </div>
              )}

              {step.note && (
                <p className="flex border-l-2 border-border pl-2.5 text-xs leading-relaxed whitespace-pre-wrap text-muted-foreground">
                  {step.note}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};
