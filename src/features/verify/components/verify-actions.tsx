import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { GatePhoto } from "@/features/gate/components/gate-photo";
import { ACTION_LABELS } from "@/features/gate/constants";
import { useGateMutations } from "@/features/gate/hooks/use-gate-mutations";
import { verifyGateQuery } from "../queries";
import type { VerifyActionsProps } from "../types";

export const VerifyPhotos = ({ token }: VerifyActionsProps) => {
  const { data } = useQuery(verifyGateQuery(token));
  const permit = data?.data;

  if (!permit || permit.attachments.length === 0) return null;

  return (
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
  );
};

export const VerifyActions = ({ token }: VerifyActionsProps) => {
  const queryClient = useQueryClient();
  const { data } = useQuery(verifyGateQuery(token));
  const { record } = useGateMutations();
  const permit = data?.data;
  const action = permit?.gate.action;

  return (
    <>
      {permit?.gate.message && (
        <p className="text-center text-sm text-muted-foreground">{permit.gate.message}</p>
      )}
      <div className="flex flex-col gap-1.5">
        {permit && action && (
          <Button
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
        <Button variant="outline" render={<Link to="/permits/verify" />}>
          Kembali ke Verifikasi
        </Button>
      </div>
    </>
  );
};
