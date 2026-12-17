import { createFileRoute } from "@tanstack/react-router";
import { noop } from "@tanstack/react-query";
import { DepartmentsPage } from "@/features/master/departments/components/departments-page";
import { DEPARTMENT_PAGE_SIZE } from "@/features/master/departments/constants";
import { departmentListQuery } from "@/features/master/departments/queries";
import { departmentSearchSchema } from "@/features/master/departments/schemas";

export const Route = createFileRoute("/_authenticated/master/departments")({
  validateSearch: departmentSearchSchema,

  loaderDeps: ({ search }) => ({
    page: search.page,
    q: search.q,
    status: search.status,
  }),

  loader: ({ context, deps }) => {
    void context.queryClient
      .query(
        departmentListQuery({
          ...deps,
          per_page: DEPARTMENT_PAGE_SIZE,
        }),
      )
      .catch(noop);
  },

  component: DepartmentsPage,
});
