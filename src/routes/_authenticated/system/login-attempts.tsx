import { createFileRoute } from "@tanstack/react-router";
import { LoginAttemptsPage } from "@/features/system/login-attempts/components/login-attempts-page";
import type {
  LoginAttemptReason,
  LoginAttemptSearch,
  LoginAttemptSort,
  LoginAttemptStatus,
} from "@/features/system/login-attempts/types";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const REASONS = new Set<string>(["invalid_credentials", "inactive_account", "user_not_found"]);
const SORTS = new Set<string>(["oldest", "identifier_asc", "identifier_desc"]);

const asDate = (value: unknown): string | undefined =>
  typeof value === "string" && DATE_RE.test(value) ? value : undefined;

export const Route = createFileRoute("/_authenticated/system/login-attempts")({
  staticData: { breadcrumb: "Percobaan Login" },
  validateSearch: (search: Record<string, unknown>): LoginAttemptSearch => ({
    q: typeof search.q === "string" && search.q.trim() ? search.q.trim() : undefined,
    status:
      search.status === "success" || search.status === "failed"
        ? (search.status as LoginAttemptStatus)
        : undefined,
    failure_reason:
      typeof search.failure_reason === "string" && REASONS.has(search.failure_reason)
        ? (search.failure_reason as LoginAttemptReason)
        : undefined,
    from: asDate(search.from),
    to: asDate(search.to),
    sort:
      typeof search.sort === "string" && SORTS.has(search.sort)
        ? (search.sort as LoginAttemptSort)
        : undefined,
    page: Number(search.page) > 1 ? Math.trunc(Number(search.page)) : undefined,
  }),
  component: LoginAttemptsPage,
});
