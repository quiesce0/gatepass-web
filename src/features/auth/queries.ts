import { queryOptions } from "@tanstack/react-query";
import { AUTH_KEYS } from "./constants";
import { authService } from "./services";

export const meQuery = () =>
  queryOptions({
    queryKey: AUTH_KEYS.me,
    queryFn: ({ signal }) => authService.me(signal),
    staleTime: 5 * 60 * 1000,
  });
