import type { GateDirection, GateTab } from "./types";

export const GATE_TABS: { value: GateTab; label: string }[] = [
  { value: "expected", label: "Akan keluar" },
  { value: "outside", label: "Sedang di luar" },
];

export const ACTION_LABELS: Record<GateDirection, string> = {
  OUT: "Catat Keluar",
  IN: "Catat Kembali",
};

export const LOG_LABELS: Record<GateDirection, string> = {
  OUT: "Keluar",
  IN: "Kembali",
};
