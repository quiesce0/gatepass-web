import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { toErrorMessage } from "@/lib/utils/api";
import { SUCCESS_MESSAGES } from "../constants";
import { approvalService } from "../services";

export function useApprovalMutations() {
  const queryClient = useQueryClient();

  const decide = useMutation({
    mutationFn: approvalService.decide,
    onSuccess: (_, { action, stepNo }) => {
      const title =
        action === "approve" && stepNo === 1 ? "Disetujui, menunggu HR" : SUCCESS_MESSAGES[action];

      toast.add({ title, type: "success" });
    },
    onError: (error) => {
      toast.add({ title: toErrorMessage(error), type: "error" });
    },
    onSettled: () => queryClient.invalidateQueries(),
  });

  return { decide };
}
