import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { toErrorMessage } from "@/lib/utils/api";
import { USER_KEYS, USER_TOAST } from "../constants";
import { userService } from "../services";
import type { CreateUserInput, UpdateUserInput } from "../types";

export const useUserMutations = () => {
  const queryClient = useQueryClient();

  const handlers = (message: (typeof USER_TOAST)["created"]) => ({
    onSuccess: async () => {
      toast.add(message);
      await queryClient.invalidateQueries({ queryKey: USER_KEYS.all });
    },
    onError: (error: Error) => {
      toast.add(USER_TOAST.error(toErrorMessage(error)));
    },
  });

  const create = useMutation({
    mutationFn: (input: CreateUserInput) => userService.create(input),
    ...handlers(USER_TOAST.created),
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateUserInput }) =>
      userService.update(id, input),
    ...handlers(USER_TOAST.updated),
  });

  const deactivate = useMutation({
    mutationFn: (id: string) => userService.deactivate(id),
    ...handlers(USER_TOAST.deactivated),
  });

  const resetPassword = useMutation({
    mutationFn: (id: string) => userService.resetPassword(id),
    ...handlers(USER_TOAST.passwordReset),
  });

  return { create, update, deactivate, resetPassword };
};
