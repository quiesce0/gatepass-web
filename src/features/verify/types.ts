import type { GateDirection } from "@/features/gate/types";

export type VerifyStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

export interface VerifyPermit {
  permit_no: string;
  status: VerifyStatus;
  purpose: string;
  planned_out_at: string;
  planned_return_at: string | null;
  requester_name: string | null;
  department_name: string | null;
  category_name: string | null;
  vehicle_plate_no: string | null;
  vehicle_driver: string | null;
  items: { id: string; item_name: string; qty: string }[];
  approvals: {
    stage: "DEPARTMENT" | "HR";
    status: string;
    decided_by: string | null;
    decided_at: string | null;
  }[];
  logs: { direction: GateDirection; logged_at: string }[];
  can_verify: boolean;
}

export interface VerifyResponse {
  data: VerifyPermit;
}

export interface PermitDocumentProps {
  permit: VerifyPermit;
  qrImage: string;
}

export interface VerifyActionsProps {
  token: string;
}
