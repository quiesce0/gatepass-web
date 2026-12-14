import { HTTPError } from "ky";
import type { User } from "@/features/master/users/types";
import { csrf, http } from "@/lib/http";
import { getData } from "@/lib/utils/api";
import type { ChangePasswordInput, LoginCredentials } from "./types";

export const authService = {
  login: async (input: LoginCredentials): Promise<User> => {
    await csrf();

    return getData<User>(http.post("login", { json: input }));
  },

  me: async (signal?: AbortSignal): Promise<User | null> => {
    try {
      return await getData<User>(http.get("me", { signal }));
    } catch (error) {
      if (error instanceof HTTPError && error.response.status === 401) {
        return null;
      }

      throw error;
    }
  },

  changePassword: async (input: ChangePasswordInput): Promise<void> => {
    await http.put("me/password", { json: input });
  },

  logout: async (): Promise<void> => {
    await http.post("logout");
  },
};
