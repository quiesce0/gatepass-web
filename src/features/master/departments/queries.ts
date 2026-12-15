import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { DEPARTMENT_KEYS } from "./constants";
import { departmentService } from "./services";
import type { DepartmentListParams } from "./types";

export const departmentListQuery = (params: DepartmentListParams) =>
  queryOptions({
    queryKey: DEPARTMENT_KEYS.list(params),
    queryFn: ({ signal }) => departmentService.list(params, signal),
    placeholderData: keepPreviousData,
  });
