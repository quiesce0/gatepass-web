import { useMutation } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { toErrorMessage } from "@/lib/utils/api";
import { approvalService } from "../services";
import type { ApprovalAction } from "../types";

export const useEmailDecision = (
  token: string,
  onSuccess?: (message: string, action: ApprovalAction) => void,
) => {
  return useMutation({
    mutationFn: (action: ApprovalAction) => approvalService.emailDecide(token, action),
    onSuccess: (response, action) => {
      toast.add({ title: response.message, type: "success" });
      onSuccess?.(response.message, action);
    },
    onError: (error) => {
      toast.add({ title: toErrorMessage(error), type: "error" });
    },
  });
};
