import { Badge } from "@/components/ui/badge";
import { PERMIT_STATUS_BADGE, PERMIT_STATUS_LABELS } from "../constants";
import type { PermitStatusBadgeProps } from "../types";

export const PermitStatusBadge = ({ status }: PermitStatusBadgeProps) => (
  <Badge variant={PERMIT_STATUS_BADGE[status]}>{PERMIT_STATUS_LABELS[status]}</Badge>
);
