import type { ApproverCandidate, EmployeeLevel } from "./types";

export const LEVEL_RANK: Record<EmployeeLevel, number> = {
  STAFF: 0,
  SUPERVISOR: 1,
  MANAGER: 2,
};

export const MAX_APPROVERS = 5;

export const eligibleApprovers = (candidates: ApproverCandidate[], level: EmployeeLevel) =>
  candidates.filter((candidate) => LEVEL_RANK[candidate.level] > LEVEL_RANK[level]);
