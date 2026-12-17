import { createFileRoute } from "@tanstack/react-router";
import { noop } from "@tanstack/react-query";
import { UsersPage } from "@/features/master/users/components/users-page";
import { USER_PAGE_SIZE } from "@/features/master/users/constants";
import { userListQuery, userOptionsQuery } from "@/features/master/users/queries";
import { userSearchSchema } from "@/features/master/users/schemas";

export const Route = createFileRoute("/_authenticated/master/users")({
  validateSearch: userSearchSchema,

  loaderDeps: ({ search }) => ({
    page: search.page,
    q: search.q,
    department_id: search.department_id,
    role: search.role,
    status: search.status,
  }),

  loader: async ({ context, deps }) => {
    void context.queryClient
      .query(
        userListQuery({
          ...deps,
          per_page: USER_PAGE_SIZE,
        }),
      )
      .catch(noop);

    await context.queryClient.query({
      ...userOptionsQuery(),
      staleTime: "static",
    });
  },

  component: UsersPage,
});
