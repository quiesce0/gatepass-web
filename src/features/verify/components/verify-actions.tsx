import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { GatePhoto } from "@/features/gate/components/gate-photo";
import { ACTION_LABELS } from "@/features/gate/constants";
import { useGateMutations } from "@/features/gate/hooks/use-gate-mutations";
import { verifyGateQuery } from "../queries";
import type { VerifyActionsProps } from "../types";

export const VerifyActions = ({ token }: VerifyActionsProps) => {
  const queryClient = useQueryClient();
  const { data } = useQuery(verifyGateQuery(token));
  const { record } = useGateMutations();
  const permit = data?.data;

  if (!permit) return null;

  const { action, message } = permit.gate;

  return (
    <div className="flex flex-col gap-3">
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

      {message && <p className="text-center text-sm text-muted-foreground">{message}</p>}

      {action && (
        <Button
          size="lg"
          disabled={record.isPending}
          onClick={() =>
            record.mutate(
              { permitId: permit.id, direction: action },
              { onSettled: () => queryClient.invalidateQueries({ queryKey: ["verify", token] }) },
            )
          }
        >
          {record.isPending ? "Memproses..." : ACTION_LABELS[action]}
        </Button>
      )}
    </div>
  );
};
