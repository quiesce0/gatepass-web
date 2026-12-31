import type { ComponentProps } from "react";
import type { Pagination } from "@/components/shared/table-pagination";

export type GateTab = "expected" | "outside";

export type GateDirection = "OUT" | "IN";

export interface GateSearch {
  tab?: GateTab;
  page?: number;
  q?: string;
}

export type GateListParams = GateSearch;

export interface GatePermit {
  id: string;
  permit_no: string;
  status: string;
  purpose: string;
  planned_out_at: string;
  planned_return_at: string | null;
  requester: { id: string; employee_number: string; full_name: string } | null;
  department: { id: string; name: string } | null;
  goods: {
    category: { name: string; color: string } | null;
    ownership_status: string;
    vehicle_plate_no: string | null;
    vehicle_driver: string | null;
  } | null;
  items: { id: string; item_name: string; qty: string }[];
  attachments: { id: string; original_name: string }[];
  logs: { direction: GateDirection; logged_at: string; officer: string | null }[];
  requires_return: boolean;
  gate: { action: GateDirection | null; message: string | null };
  verify_token: string;
}

export interface GateList {
  data: GatePermit[];
  meta: ComponentProps<typeof Pagination>["meta"];
}

export interface GateResponse {
  data: GatePermit;
}

export interface GateRecordInput {
  permitId: string;
  direction: GateDirection;
}

export interface GateScannerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onScan: (code: string) => void;
}

export interface GatePhotoProps {
  permitId: string;
  attachmentId: string;
  name: string;
}

export interface GatePermitDialogProps {
  permit: GatePermit | null;
  isPending: boolean;
  onClose: () => void;
  onRecord: (permit: GatePermit) => void;
}
