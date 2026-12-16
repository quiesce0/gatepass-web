import { cn } from "cn";
import type { ApprovalFlowStep } from "../types";

export const ApprovalFlow = ({ steps }: { steps: ApprovalFlowStep[] }) => (
  <ol className="flex flex-col gap-2 rounded-lg bg-muted/40 p-3">
    {steps.map((step) => {
      const names = step.names.join(" atau ");

      return (
        <li key={step.step_no} className="flex items-start gap-3">
          <span
            className={cn(
              "flex size-5 shrink-0 items-center justify-center rounded-full border text-xs font-medium",
              step.skipped && "text-muted-foreground",
            )}
          >
            {step.step_no}
          </span>

          <div className="min-w-0 text-xs">
            <p className="font-medium">{step.label}</p>

            <p className="text-muted-foreground">
              {step.skipped
                ? "Dilewati"
                : step.auto_approved
                  ? `${names} (disetujui otomatis karena Anda approver tahap ini)`
                  : step.names.length > 1
                    ? `${names} (salah satu cukup menyetujui)`
                    : names || "Belum ada atasan, hubungi HR"}
            </p>
          </div>
        </li>
      );
    })}
  </ol>
);
