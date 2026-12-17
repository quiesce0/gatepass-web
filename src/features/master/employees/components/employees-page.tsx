import { keepPreviousData, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Edit03Icon, FilterRemoveIcon, RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { getRouteApi } from "@tanstack/react-router";
import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { OptionSelect } from "@/components/shared/option-select";
import { EMPLOYEE_PAGE_SIZE, EMPLOYEE_STATUS_OPTIONS, LEVEL_LABELS } from "../constants";
import { employeeListQuery, employeeOptionsQuery } from "../queries";
import type { Employee, EmployeeLevel, EmployeeListParams } from "../types";
import { EmployeeFormDialog } from "./employee-form-dialog";
import { cn } from "cn";

const routeApi = getRouteApi("/_authenticated/master/employees");

const ALL = "all";

export const EmployeesPage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const isXl = useBreakpoint("xl");

  const [editing, setEditing] = useState<Employee | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [searchKey, setSearchKey] = useState(0);

  const {
    data: employees,
    isFetching,
    refetch,
  } = useQuery({
    ...employeeListQuery({
      ...search,
      per_page: EMPLOYEE_PAGE_SIZE,
    }),
    placeholderData: keepPreviousData,
  });

  const { data: options } = useSuspenseQuery(employeeOptionsQuery());

  const hasFilter = Boolean(search.q || search.department_id || search.level || search.status);

  const setFilter = (filter: EmployeeListParams) =>
    navigate({
      search: (prev) => ({
        ...prev,
        page: undefined,
        ...filter,
      }),
      replace: true,
    });

  const { debounced: onSearch, cancel: cancelSearch } = useDebouncedCallback((value: string) => {
    setFilter({
      q: value.trim() || undefined,
    });
  }, 400);

  const resetFilters = () => {
    cancelSearch();
    setSearchKey((key) => key + 1);

    setFilter({
      q: undefined,
      department_id: undefined,
      level: undefined,
      status: undefined,
    });
  };

  const fromValue = <T extends string>(value: string) => (value === ALL ? undefined : (value as T));

  const openCreateDialog = () => {
    setEditing(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (employee: Employee) => {
    setEditing(employee);
    setIsDialogOpen(true);
  };

  const toolbar = (
    <div className={cn("flex min-w-0 flex-col gap-2.5 p-3", isXl && "xl:flex-row xl:items-center")}>
      <Input
        key={searchKey}
        type="search"
        defaultValue={search.q}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Cari NIK atau nama"
        aria-label="Cari karyawan"
        className="w-full min-w-0 xl:max-w-xs"
      />

      <div
        className={cn(
          "grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2",
          isXl && "xl:flex xl:flex-1 xl:items-center xl:justify-end",
        )}
      >
        <OptionSelect
          label="Filter departemen"
          className={cn("col-span-3 w-full min-w-0", isXl && "xl:col-span-1 xl:w-44 xl:shrink-0")}
          value={search.department_id ?? ALL}
          options={[
            { value: ALL, label: "Semua departemen" },
            ...options.departments.map((department) => ({
              value: department.id,
              label: department.name,
            })),
          ]}
          onChange={(value) =>
            setFilter({
              department_id: fromValue(value),
            })
          }
        />

        <OptionSelect
          label="Filter level"
          className={cn("col-span-1 w-full min-w-0", isXl && "xl:w-40 xl:shrink-0")}
          value={search.level ?? ALL}
          options={[
            { value: ALL, label: "Semua level" },
            ...Object.entries(LEVEL_LABELS).map(([value, label]) => ({
              value,
              label,
            })),
          ]}
          onChange={(value) =>
            setFilter({
              level: fromValue<EmployeeLevel>(value),
            })
          }
        />

        <OptionSelect
          label="Filter status"
          className={cn("col-span-1 w-full min-w-0", isXl && "xl:w-36 xl:shrink-0")}
          value={search.status ?? ALL}
          options={[{ value: ALL, label: "Semua status" }, ...EMPLOYEE_STATUS_OPTIONS]}
          onChange={(value) =>
            setFilter({
              status: fromValue<"active" | "inactive">(value),
            })
          }
        />

        <div
          className={cn(
            "col-span-1 flex items-center justify-end gap-1.5",
            isXl && "xl:col-span-1 xl:ml-1",
          )}
        >
          {hasFilter && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={resetFilters}
                    aria-label="Reset filter"
                  >
                    <HugeiconsIcon icon={FilterRemoveIcon} strokeWidth={2} />
                  </Button>
                }
              />
              <TooltipContent side="top">Reset filter</TooltipContent>
            </Tooltip>
          )}

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  aria-label="Refresh daftar karyawan"
                >
                  <HugeiconsIcon
                    icon={RefreshIcon}
                    strokeWidth={2}
                    className={isFetching ? "animate-spin" : ""}
                  />
                </Button>
              }
            />
            <TooltipContent side="top">Refresh data</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight">Karyawan</h1>
          <p className="text-sm text-muted-foreground">
            Kelola data karyawan dan atasan departemen. Klik baris untuk mengubah.
          </p>
        </div>

        <Button className="w-full sm:w-auto" onClick={openCreateDialog}>
          Tambah karyawan
        </Button>
      </div>

      <DataTable<Employee>
        className="min-w-245 table-fixed"
        data={employees?.data ?? []}
        isLoading={isFetching}
        getRowKey={(employee) => employee.id}
        toolbar={toolbar}
        onRowClick={openEditDialog}
        footer={
          employees && (
            <Pagination
              meta={employees.meta}
              onPageChange={(page) =>
                navigate({
                  search: (prev) => ({
                    ...prev,
                    page,
                  }),
                })
              }
            />
          )
        }
        columns={[
          {
            id: "name",
            header: "Karyawan",
            colClassName: "w-[220px] sm:w-[250px]",
            cell: (employee) => (
              <div className="min-w-0">
                <p className="truncate text-xsm font-medium">{employee.full_name}</p>
                <p className="text-tiny tabular-nums text-muted-foreground">
                  {employee.national_id}
                </p>
              </div>
            ),
          },
          {
            id: "department",
            header: "Departemen",
            colClassName: "w-[180px]",
            cell: (employee) => (
              <span className="block truncate text-xsm">{employee.department?.name || "-"}</span>
            ),
          },
          {
            id: "level",
            header: "Level",
            colClassName: "w-[120px]",
            cell: (employee) => <span className="text-xsm">{LEVEL_LABELS[employee.level]}</span>,
          },
          {
            id: "approver",
            header: "Atasan di",
            colClassName: "w-[200px]",
            cell: (employee) => (
              <span className="block truncate text-xsm text-muted-foreground">
                {employee.approving_departments.map((department) => department.name).join(", ") ||
                  "-"}
              </span>
            ),
          },
          {
            id: "account",
            header: "Akun",
            colClassName: "w-24",
            cell: (employee) => (
              <span className="text-xsm text-muted-foreground">
                {employee.has_account ? "Ada" : "Belum"}
              </span>
            ),
          },
          {
            id: "status",
            header: "Status",
            colClassName: "w-28",
            cell: (employee) => (
              <Badge variant={employee.is_active ? "success" : "destructive"}>
                {employee.is_active ? "Aktif" : "Nonaktif"}
              </Badge>
            ),
          },
          {
            id: "actions",
            header: <span className="sr-only">Aksi</span>,
            colClassName: "w-16",
            cell: (employee) => (
              <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Ubah ${employee.full_name}`}
                        onClick={() => openEditDialog(employee)}
                      >
                        <HugeiconsIcon icon={Edit03Icon} strokeWidth={2} />
                      </Button>
                    }
                  />
                  <TooltipContent side="top">Ubah karyawan</TooltipContent>
                </Tooltip>
              </div>
            ),
          },
        ]}
      />

      <EmployeeFormDialog
        key={editing?.id ?? "create"}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        employee={editing}
      />
    </div>
  );
};
