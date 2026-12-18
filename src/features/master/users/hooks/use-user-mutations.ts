import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { toErrorMessage } from "@/lib/utils/api";
import { USER_KEYS, USER_TOAST } from "../constants";
import { userService } from "../services";
import type { CreateUserInput, UpdateUserInput } from "../types";

export const useUserMutations = () => {
  const queryClient = useQueryClient();

  const refreshList = () => {
    void queryClient.invalidateQueries({ queryKey: USER_KEYS.all });
  };

  const onError = (error: Error) => {
    toast.add(USER_TOAST.error(toErrorMessage(error)));
  };

  const create = useMutation({
    mutationFn: (input: CreateUserInput) => userService.create(input),
    onSuccess: (created) => {
      if (created.temporary_password === null) {
        toast.add(USER_TOAST.created);
      }
      refreshList();
    },
    onError,
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateUserInput }) =>
      userService.update(id, input),
    onSuccess: () => {
      toast.add(USER_TOAST.updated);
      refreshList();
    },
    onError,
  });

  const deactivate = useMutation({
    mutationFn: (id: string) => userService.deactivate(id),
    onSuccess: () => {
      toast.add(USER_TOAST.deactivated);
      refreshList();
    },
    onError,
  });

  const resetPassword = useMutation({
    mutationFn: (id: string) => userService.resetPassword(id),
    onSuccess: refreshList,
    onError,
  });

  return { create, update, deactivate, resetPassword };
};
