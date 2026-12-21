import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { EMPLOYEE_KEYS } from "./constants";
import { employeeService } from "./services";
import type { EmployeeListParams } from "./types";

export const employeeListQuery = (params: EmployeeListParams) =>
  queryOptions({
    queryKey: EMPLOYEE_KEYS.list(params),
    queryFn: ({ signal }) => employeeService.list(params, signal),
    placeholderData: keepPreviousData,
  });

export const employeeDetailQuery = (id: string) =>
  queryOptions({
    queryKey: EMPLOYEE_KEYS.detail(id),
    queryFn: ({ signal }) => employeeService.detail(id, signal),
  });

export const employeeOptionsQuery = () =>
  queryOptions({
    queryKey: EMPLOYEE_KEYS.options(),
    queryFn: ({ signal }) => employeeService.options(signal),
    staleTime: Infinity,
  });
