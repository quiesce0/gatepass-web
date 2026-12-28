import * as v from "valibot";
import { NOTE_MAX_LENGTH } from "./constants";

export const decisionSchema = v.pipe(
  v.object({
    note: v.pipe(
      v.string(),
      v.trim(),
      v.maxLength(NOTE_MAX_LENGTH, `Maksimal ${NOTE_MAX_LENGTH} karakter.`),
    ),
    noteRequired: v.boolean(),
  }),
  v.forward(
    v.partialCheck(
      [["note"], ["noteRequired"]],
      (input) => !input.noteRequired || input.note.length > 0,
      "Alasan wajib diisi.",
    ),
    ["note"],
  ),
);

export type DecisionFormValues = v.InferInput<typeof decisionSchema>;
