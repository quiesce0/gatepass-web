import { useQuery } from "@tanstack/react-query";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { toErrorMessage } from "@/lib/utils/api";
import { approvalFlowQuery } from "../queries";
import { ApprovalFlow } from "./approval-flow";

export const ApprovalFlowPreview = ({ requesterId }: { requesterId: string }) => {
  const { data, isLoading, error } = useQuery(approvalFlowQuery(requesterId));

  return (
    <div className="flex flex-col gap-1.5">
      <Label>Persetujuan dikirim ke</Label>

      {isLoading && (
        <div className="flex items-center gap-2 rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">
          <Spinner />
          Menghitung alur persetujuan...
        </div>
      )}

      {error && (
        <Alert variant="destructive" aria-live="polite">
          <AlertDescription>{toErrorMessage(error)}</AlertDescription>
        </Alert>
      )}

      {data && <ApprovalFlow steps={data} />}
    </div>
  );
};
