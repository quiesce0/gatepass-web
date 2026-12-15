import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { toErrorMessage } from "@/lib/utils/api";
import { USER_KEYS } from "../../users/constants";
import { EMPLOYEE_KEYS, EMPLOYEE_TOAST } from "../constants";
import { employeeService } from "../services";
import type { CreateEmployeeInput, UpdateEmployeeInput } from "../types";

export const useEmployeeMutations = () => {
  const queryClient = useQueryClient();

  const handlers = (message: (typeof EMPLOYEE_TOAST)["created"]) => ({
    onSuccess: async () => {
      toast.add(message);
      // Opsi karyawan di form akun dan status atasan di daftar pengguna ikut berubah.
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: EMPLOYEE_KEYS.all }),
        queryClient.invalidateQueries({ queryKey: USER_KEYS.all }),
      ]);
    },
    onError: (error: Error) => {
      toast.add(EMPLOYEE_TOAST.error(toErrorMessage(error)));
    },
  });

  const create = useMutation({
    mutationFn: (input: CreateEmployeeInput) => employeeService.create(input),
    ...handlers(EMPLOYEE_TOAST.created),
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateEmployeeInput }) =>
      employeeService.update(id, input),
    ...handlers(EMPLOYEE_TOAST.updated),
  });

  return { create, update };
};
