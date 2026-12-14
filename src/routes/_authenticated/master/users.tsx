import { createFileRoute } from "@tanstack/react-router";
import { USER_PAGE_SIZE } from "@/features/master/users/constants";
import { UsersPage } from "@/features/master/users/components/users-page";
import { userSearchSchema } from "@/features/master/users/schemas";
import { userListQuery, userOptionsQuery } from "@/features/master/users/queries";

export const Route = createFileRoute("/_authenticated/master/users")({
  validateSearch: userSearchSchema,

  loaderDeps: ({ search }) => ({
    page: search.page,
    q: search.q,
    department_id: search.department_id,
    role: search.role,
    status: search.status,
  }),

  loader: ({ context, deps }) => {
    void context.queryClient
      .query(
        userListQuery({
          ...deps,
          per_page: USER_PAGE_SIZE,
        }),
      )
      .catch(() => { });

    void context.queryClient
      .query(userOptionsQuery())
      .catch(() => { });
  },

  component: UsersPage,
});
