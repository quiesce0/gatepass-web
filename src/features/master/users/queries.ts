import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { USER_KEYS } from "./constants";
import { userService } from "./services";
import type { UserListParams } from "./types";

export const userListQuery = (params: UserListParams) =>
  queryOptions({
    queryKey: USER_KEYS.list(params),
    queryFn: ({ signal }) => userService.list(params, signal),
    placeholderData: keepPreviousData,
  });

export const userDetailQuery = (id: string) =>
  queryOptions({
    queryKey: USER_KEYS.detail(id),
    queryFn: ({ signal }) => userService.detail(id, signal),
  });

export const userOptionsQuery = () =>
  queryOptions({
    queryKey: USER_KEYS.options(),
    queryFn: ({ signal }) => userService.options(signal),
    staleTime: Infinity,
  });
