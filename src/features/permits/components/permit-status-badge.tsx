import { Badge } from "@/components/ui/badge";
import { PERMIT_STATUS_BADGE, PERMIT_STATUS_LABELS } from "../constants";
import type { PermitStatus } from "../types";

export const PermitStatusBadge = ({ status }: { status: PermitStatus }) => (
  <Badge variant={PERMIT_STATUS_BADGE[status]}>{PERMIT_STATUS_LABELS[status]}</Badge>
);
