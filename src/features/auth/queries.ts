import { queryOptions } from "@tanstack/react-query";
import { AUTH_KEYS } from "@/features/auth/constants";
import { authService } from "@/features/auth/services";

export const authQueries = {
  /**
   * Fetch current authenticated user session details.
   */
  me: () =>
    queryOptions({
      queryKey: AUTH_KEYS.me,
      queryFn: () => authService.me(),
      staleTime: 5 * 60 * 1000,
    }),
};
