import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { AUTH_KEYS, AUTH_TOAST } from "@/features/auth/constants";
import { authService } from "@/features/auth/services";
import { toast } from "@/lib/toast";
import { getFirstName } from "@/lib/utils/string";
import type { ChangePasswordInput, LoginCredentials } from "../types";

export const useAuth = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const login = useMutation({
    mutationFn: (input: LoginCredentials) => authService.login(input),
    onSuccess: (user) => {
      queryClient.setQueryData(AUTH_KEYS.me, user);
      toast.add(AUTH_TOAST.loginSuccess(getFirstName(user.full_name) || user.national_id));
    },
  });

  const changePassword = useMutation({
    mutationFn: (input: ChangePasswordInput) => authService.changePassword(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: AUTH_KEYS.me });
      toast.add(AUTH_TOAST.passwordChanged);
    },
  });

  const logout = useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: async () => {
      queryClient.clear();
      queryClient.setQueryData(AUTH_KEYS.me, null);
      toast.add(AUTH_TOAST.logoutSuccess);
      await router.navigate({ to: "/auth" });
    },
    onError: () => {
      toast.add(AUTH_TOAST.logoutError);
    },
  });

  return { login, changePassword, logout };
};
