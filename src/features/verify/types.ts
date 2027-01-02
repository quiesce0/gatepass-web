import type { ApprovalStep } from "@/features/permits/types";
import type { GateDirection } from "@/features/gate/types";

export type VerifyStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

export interface VerifyPermit {
  permit_no: string;
  status: VerifyStatus;
  purpose: string;
  planned_out_at: string;
  planned_return_at: string | null;
  created_at: string;
  created_by_name: string | null;
  requires_return: boolean;
  requester_name: string | null;
  department_name: string | null;
  category_name: string | null;
  category_color: string | null;
  vehicle_plate_no: string | null;
  vehicle_driver: string | null;
  items: { id: string; item_name: string; qty: string }[];
  attachments: {
    id: string;
    original_name: string;
    mime: string;
    size_bytes: number;
    url: string;
  }[];
  approvals: Extract<ApprovalStep, { decided_by: unknown }>[];
  requester_number: string | null;
  ownership_status: string | null;
  borrow_note: string | null;
  categories: { name: string; description: string | null; selected: boolean }[];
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

export interface PdfCheckProps {
  checked: boolean;
  label: string;
  hint?: string | null;
}

export interface PdfStampProps {
  title: string;
  role: string;
  tone: "blue" | "green";
  name?: string | null;
  time?: string | null;
}

export interface PdfLineProps {
  label: string;
  value?: string | null;
}

export interface PrintPermitButtonProps {
  permitId: string;
  token: string;
  permitNo: string;
  variant?: "ghost" | "outline";
}
