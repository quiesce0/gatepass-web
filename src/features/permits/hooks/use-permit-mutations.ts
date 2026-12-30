import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { toErrorMessage } from "@/lib/utils/api";
import { PERMIT_KEYS, PERMIT_TOAST } from "../constants";
import { permitService } from "../services";

export const usePermitMutations = () => {
  const queryClient = useQueryClient();

  const refreshLists = () => {
    void queryClient.invalidateQueries({
      queryKey: PERMIT_KEYS.lists(),
    });
  };

  const onError = (error: Error) => {
    toast.add(PERMIT_TOAST.error(toErrorMessage(error)));
  };

  const createGoods = useMutation({
    mutationFn: (body: FormData) => permitService.createGoods(body),
    onSuccess: () => {
      toast.add(PERMIT_TOAST.submitted);
      refreshLists();
    },
    onError,
  });

  const cancel = useMutation({
    mutationFn: (id: string) => permitService.cancel(id),
    onSuccess: (permit) => {
      toast.add(PERMIT_TOAST.cancelled);
      refreshLists();

      void queryClient.invalidateQueries({
        queryKey: PERMIT_KEYS.detail(permit.id),
      });
    },
    onError,
  });

  const resendEmail = useMutation({
    mutationFn: (id: string) => permitService.resendEmail(id),
    onSuccess: () => {
      toast.add(PERMIT_TOAST.emailResent);
    },
    onError,
  });

  return {
    createGoods,
    cancel,
    resendEmail,
  };
};
