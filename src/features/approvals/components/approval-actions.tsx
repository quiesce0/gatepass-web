import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useApprovalMutations } from "../hooks/use-approval-mutations";
import { decisionQuery } from "../queries";
import type { ApprovalAction, ApprovalActionsProps } from "../types";

export function ApprovalActions({ permitId }: ApprovalActionsProps) {
  const { data } = useQuery(decisionQuery(permitId));
  const { decide } = useApprovalMutations();
  const decision = data?.decision;

  if (!decision) return null;

  const submit = (action: ApprovalAction) =>
    decide.mutate({ permitId, action, stepNo: decision.step_no });

  return (
    <div className="flex flex-wrap gap-2">
      <Button disabled={decide.isPending} onClick={() => submit("approve")}>
        Setujui
      </Button>
      <Button variant="destructive" disabled={decide.isPending} onClick={() => submit("reject")}>
        Tolak
      </Button>
    </div>
  );
}
