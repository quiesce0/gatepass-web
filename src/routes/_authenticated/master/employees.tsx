import { createFileRoute } from "@tanstack/react-router";
import { noop } from "@tanstack/react-query";
import { EmployeesPage } from "@/features/master/employees/components/employees-page";
import { EMPLOYEE_PAGE_SIZE } from "@/features/master/employees/constants";
import { employeeListQuery, employeeOptionsQuery } from "@/features/master/employees/queries";
import { employeeSearchSchema } from "@/features/master/employees/schemas";

export const Route = createFileRoute("/_authenticated/master/employees")({
  validateSearch: employeeSearchSchema,

  loaderDeps: ({ search }) => ({
    page: search.page,
    q: search.q,
    department_id: search.department_id,
    level: search.level,
    status: search.status,
  }),

  loader: async ({ context, deps }) => {
    void context.queryClient
      .query(
        employeeListQuery({
          ...deps,
          per_page: EMPLOYEE_PAGE_SIZE,
        }),
      )
      .catch(noop);

    await context.queryClient.query({
      ...employeeOptionsQuery(),
      staleTime: "static",
    });
  },

  component: EmployeesPage,
});
