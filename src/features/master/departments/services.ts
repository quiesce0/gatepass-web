import { http } from "@/lib/http";
import { getData, toSearchParams } from "@/lib/utils/api";
import type {
  CreateDepartmentInput,
  DeleteDepartmentResult,
  Department,
  DepartmentList,
  DepartmentListParams,
  UpdateDepartmentInput,
} from "./types";

export const departmentService = {
  list: (params: DepartmentListParams, signal?: AbortSignal): Promise<DepartmentList> =>
    http
      .get("master/departments", { searchParams: toSearchParams(params), signal })
      .json<DepartmentList>(),

  create: (input: CreateDepartmentInput): Promise<Department> =>
    getData<Department>(http.post("master/departments", { json: input })),

  update: (id: string, input: UpdateDepartmentInput): Promise<Department> =>
    getData<Department>(http.put(`master/departments/${id}`, { json: input })),

  remove: (id: string): Promise<DeleteDepartmentResult> =>
    http.delete(`master/departments/${id}`).json<DeleteDepartmentResult>(),
};
