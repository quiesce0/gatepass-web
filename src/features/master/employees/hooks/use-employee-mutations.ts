import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { USER_KEYS } from "../../users/constants";
import { EMPLOYEE_KEYS, EMPLOYEE_TOAST } from "../constants";
import { employeeService } from "../services";
import type { CreateEmployeeInput, EmployeeImportRow, UpdateEmployeeInput } from "../types";
import { toErrorMessage } from "@/lib/utils/api";

export const useEmployeeMutations = () => {
  const queryClient = useQueryClient();

  const refreshLists = () => {
    void queryClient.invalidateQueries({ queryKey: EMPLOYEE_KEYS.all });
    void queryClient.invalidateQueries({ queryKey: USER_KEYS.all });
  };

  const onError = (error: Error) => {
    toast.add(EMPLOYEE_TOAST.error(toErrorMessage(error)));
  };

  const create = useMutation({
    mutationFn: (input: CreateEmployeeInput) => employeeService.create(input),
    onSuccess: () => {
      toast.add(EMPLOYEE_TOAST.created);
      refreshLists();
    },
    onError,
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateEmployeeInput }) =>
      employeeService.update(id, input),
    onSuccess: () => {
      toast.add(EMPLOYEE_TOAST.updated);
      refreshLists();
    },
    onError,
  });

  const importEmployees = useMutation({
    mutationFn: (rows: EmployeeImportRow[]) => employeeService.import(rows),
    onSuccess: (result) => {
      toast.add({ title: result.message, type: "success" });
      refreshLists();
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => employeeService.remove(id),
    onSuccess: (result) => {
      toast.add({ title: result.message, type: "success" });
      refreshLists();
    },
    onError,
  });

  return { create, update, remove, importEmployees };
};
