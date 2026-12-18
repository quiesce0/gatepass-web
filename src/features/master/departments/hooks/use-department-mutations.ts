import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { EMPLOYEE_KEYS } from "../../employees/constants";
import { USER_KEYS } from "../../users/constants";
import { DEPARTMENT_KEYS, DEPARTMENT_TOAST } from "../constants";
import { departmentService } from "../services";
import type { CreateDepartmentInput, UpdateDepartmentInput } from "../types";
import { toErrorMessage } from "@/lib/utils/api";

export const useDepartmentMutations = () => {
  const queryClient = useQueryClient();

  const refreshLists = () => {
    void queryClient.invalidateQueries({ queryKey: DEPARTMENT_KEYS.all });
    void queryClient.invalidateQueries({ queryKey: EMPLOYEE_KEYS.all });
    void queryClient.invalidateQueries({ queryKey: USER_KEYS.all });
  };

  const onError = (error: Error) => {
    toast.add(DEPARTMENT_TOAST.error(toErrorMessage(error)));
  };

  const create = useMutation({
    mutationFn: (input: CreateDepartmentInput) => departmentService.create(input),
    onSuccess: () => {
      toast.add(DEPARTMENT_TOAST.created);
      refreshLists();
    },
    onError,
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateDepartmentInput }) =>
      departmentService.update(id, input),
    onSuccess: () => {
      toast.add(DEPARTMENT_TOAST.updated);
      refreshLists();
    },
    onError,
  });

  const remove = useMutation({
    mutationFn: (id: string) => departmentService.remove(id),
    onSuccess: (result) => {
      toast.add({ title: result.message, type: "success" });
      refreshLists();
    },
    onError,
  });

  return { create, update, remove };
};
