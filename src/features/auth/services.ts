import { HTTPError } from "ky";
import { csrf, http } from "@/lib/http";
import type { ResourceResponse, ValidationErrorBody } from "@/types/api/common";
import type { LoginCredentials } from "./types";
import type { User } from "@/features/master/users/types";

const toLoginError = async (error: unknown): Promise<Error> => {
  if (!(error instanceof HTTPError)) {
    return new Error("Tidak dapat terhubung ke server.");
  }

  const { status } = error.response;

  if (status === 422) {
    const body = error.data as ValidationErrorBody | undefined;

    return new Error(body?.errors?.national_id?.[0] ?? body?.message ?? "Data tidak valid.");
  }

  if (status === 429) {
    return new Error("Terlalu banyak percobaan. Coba lagi sebentar.");
  }

  if (status === 419) {
    return new Error("Sesi kedaluwarsa. Muat ulang halaman lalu coba lagi.");
  }

  return new Error("Terjadi kesalahan. Coba lagi.");
};

export const authService = {
  /**
   * Fetches the CSRF cookie itself, so callers do not need to.
   *
   * @throws {Error} With a message that is safe to show in the form.
   */
  login: async ({ national_id, password, rememberMe }: LoginCredentials): Promise<User> => {
    try {
      await csrf();

      const { data } = await http
        .post("login", {
          json: { national_id, password, rememberMe },
        })
        .json<ResourceResponse<User>>();

      return data;
    } catch (error) {
      throw await toLoginError(error);
    }
  },

  /**
   * @returns The current user, or `null` when there is no active session.
   */
  me: async (): Promise<User | null> => {
    try {
      const { data } = await http.get("me").json<ResourceResponse<User>>();

      return data;
    } catch (error) {
      if (error instanceof HTTPError && error.response.status === 401) {
        return null;
      }

      throw error;
    }
  },

  logout: async (): Promise<void> => {
    await http.post("logout");
  },
};
