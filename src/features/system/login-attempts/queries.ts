import { queryOptions } from "@tanstack/react-query";
import { LOGIN_ATTEMPT_PAGE_SIZE } from "./constants";
import { loginAttemptService } from "./services";
import type { LoginAttemptSearch } from "./types";

export const loginAttemptsQuery = (search: LoginAttemptSearch) =>
  queryOptions({
    queryKey: ["system", "login-attempts", search],
    queryFn: () => loginAttemptService.list(search, LOGIN_ATTEMPT_PAGE_SIZE),
  });
