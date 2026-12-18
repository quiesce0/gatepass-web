import { http } from "@/lib/http";
import { getData, toSearchParams } from "@/lib/utils/api";
import type {
  CreateEmployeeInput,
  DeleteEmployeeResult,
  Employee,
  EmployeeList,
  EmployeeListParams,
  EmployeeOptions,
  UpdateEmployeeInput,
} from "./types";

export const employeeService = {
  list: (params: EmployeeListParams, signal?: AbortSignal): Promise<EmployeeList> =>
    http
      .get("master/employees", {
        searchParams: toSearchParams({
          ...params,
          without_approver: params.without_approver ? 1 : undefined,
        }),
        signal,
      })
      .json<EmployeeList>(),

  detail: (id: string, signal?: AbortSignal): Promise<Employee> =>
    getData<Employee>(http.get(`master/employees/${id}`, { signal })),

  options: (signal?: AbortSignal): Promise<EmployeeOptions> =>
    getData<EmployeeOptions>(http.get("master/employees/options", { signal })),

  create: (input: CreateEmployeeInput): Promise<Employee> =>
    getData<Employee>(http.post("master/employees", { json: input })),

  update: (id: string, input: UpdateEmployeeInput): Promise<Employee> =>
    getData<Employee>(http.put(`master/employees/${id}`, { json: input })),

  remove: (id: string): Promise<DeleteEmployeeResult> =>
    http.delete(`master/employees/${id}`).json<DeleteEmployeeResult>(),
};
