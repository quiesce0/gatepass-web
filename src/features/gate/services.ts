import { http } from "@/lib/http";
import type { GateList, GateRecordInput, GateResponse, GateSearch } from "./types";

export const gateService = {
  list: ({ tab = "expected", page = 1, q }: GateSearch) =>
    http
      .get("gate/permits", {
        searchParams: {
          tab,
          page: String(page),
          ...(q && { q }),
        },
      })
      .json<GateList>(),
  lookup: (code: string) =>
    http.get("gate/lookup", { searchParams: { code } }).json<GateResponse>(),
  record: ({ permitId, direction }: GateRecordInput) =>
    http.post(`gate/permits/${permitId}/${direction.toLowerCase()}`).json<GateResponse>(),
  photo: (permitId: string, attachmentId: string) =>
    http.get(`gate/permits/${permitId}/attachments/${attachmentId}`).blob(),
};
