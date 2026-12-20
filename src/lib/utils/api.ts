import { HTTPError, type ResponsePromise } from "ky";
import type { ResourceResponse, ValidationErrorBody } from "@/types/api/common";

/** Unwraps the `data` key of a Laravel API resource. */
export const getData = async <T>(response: ResponsePromise): Promise<T> => {
  const { data } = await response.json<ResourceResponse<T>>();

  return data;
};

export const toSearchParams = (params: object): Record<string, string> =>
  Object.fromEntries(
    Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== "")
      .map(([key, value]) => [key, String(value)]),
  );

/** Returns a message that is safe to show to the user. */
export const toErrorMessage = (error: unknown): string => {
  if (!(error instanceof HTTPError)) {
    return "Tidak dapat terhubung ke server.";
  }

  const body = error.data as ValidationErrorBody | undefined;

  switch (error.response.status) {
    case 403:
      return "Anda tidak memiliki akses.";
    case 419:
      return "Sesi kedaluwarsa. Muat ulang halaman lalu coba lagi.";
    case 422:
      return Object.values(body?.errors ?? {})[0]?.[0] ?? body?.message ?? "Data tidak valid.";
    case 429:
      return "Terlalu banyak percobaan. Coba lagi sebentar.";
    default:
      return "Terjadi kesalahan. Coba lagi.";
  }
};

/**
 * All user-facing error messages. For 422 responses, includes all field errors.
 * When `limit` is provided, remaining errors are summarized as "+N more issues".
 */
export const toErrorMessages = (error: unknown, limit?: number): string[] => {
  if (!(error instanceof HTTPError) || error.response.status !== 422) {
    return [toErrorMessage(error)];
  }

  const body = error.data as ValidationErrorBody | undefined;
  const messages = [...new Set(Object.values(body?.errors ?? {}).flat())];

  if (messages.length === 0) {
    return [body?.message ?? "Invalid data."];
  }

  if (limit === undefined || messages.length <= limit) {
    return messages;
  }

  const remaining = messages.length - limit;
  return [...messages.slice(0, limit), `+${remaining} more ${remaining === 1 ? "issue" : "issues"}`];
};

