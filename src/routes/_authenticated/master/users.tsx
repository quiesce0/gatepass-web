import { createFileRoute } from "@tanstack/react-router";
import { UsersPage } from "@/features/master/users/components/users-page";
import { userSearchSchema } from "@/features/master/users/schemas";

export const Route = createFileRoute("/_authenticated/master/users")({
  staticData: { breadcrumb: "Pengguna" },
  validateSearch: userSearchSchema,
  component: UsersPage,
});
