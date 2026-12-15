import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { toErrorMessage } from "@/lib/utils/api";
import { EMPLOYEE_KEYS } from "../../employees/constants";
import { USER_KEYS } from "../../users/constants";
import { DEPARTMENT_KEYS, DEPARTMENT_TOAST } from "../constants";
import { departmentService } from "../services";
import type { CreateDepartmentInput, UpdateDepartmentInput } from "../types";

export const useDepartmentMutations = () => {
  const queryClient = useQueryClient();

  // Daftar departemen juga muncul di opsi/filter fitur karyawan dan pengguna.
  const invalidate = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: DEPARTMENT_KEYS.all }),
      queryClient.invalidateQueries({ queryKey: EMPLOYEE_KEYS.all }),
      queryClient.invalidateQueries({ queryKey: USER_KEYS.all }),
    ]);

  const onError = (error: Error) => {
    toast.add(DEPARTMENT_TOAST.error(toErrorMessage(error)));
  };

  const create = useMutation({
    mutationFn: (input: CreateDepartmentInput) => departmentService.create(input),
    onSuccess: async () => {
      toast.add(DEPARTMENT_TOAST.created);
      await invalidate();
    },
    onError,
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateDepartmentInput }) =>
      departmentService.update(id, input),
    onSuccess: async () => {
      toast.add(DEPARTMENT_TOAST.updated);
      await invalidate();
    },
    onError,
  });

  const remove = useMutation({
    mutationFn: (id: string) => departmentService.remove(id),
    onSuccess: async (result) => {
      toast.add({ title: result.message, type: "success" });
      await invalidate();
    },
    onError,
  });

  return { create, update, remove };
};
