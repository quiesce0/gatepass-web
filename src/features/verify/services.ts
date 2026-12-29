import { http } from "@/lib/http";
import type { VerifyResponse } from "./types";

export const verifyService = {
  detail: (token: string) => http.get(`verify/${token}`).json<VerifyResponse>(),
};
