import {
  Delete02Icon,
  Edit03Icon,
  FilterRemoveIcon,
  RefreshIcon,
  Upload01Icon,
  UserRemove01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { keepPreviousData, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { OptionSelect } from "@/components/shared/option-select";
import { Pagination } from "@/components/shared/table-pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Toggle } from "@/components/ui/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { buttonVariants } from "@/components/ui/variants/button-variants";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { useTableFilters } from "@/hooks/use-table-filters";
import { fromFilterValue } from "@/lib/utils/filter";
import { EMPLOYEE_PAGE_SIZE, EMPLOYEE_STATUS_OPTIONS, LEVEL_LABELS } from "../constants";
import { useEmployeeMutations } from "../hooks/use-employee-mutations";
import { employeeListQuery, employeeOptionsQuery } from "../queries";
import type { Employee, EmployeeLevel, EmployeeListParams } from "../types";
import { DeleteEmployeeDialog } from "./delete-employee-dialog";
import { EmployeeFormDialog } from "./employee-form-dialog";
import { EmployeeImportDialog } from "./employees-import-dialog";

const routeApi = getRouteApi("/_authenticated/master/employees");

const ALL = "all";

export const EmployeesPage = () => {
  const { user: currentUser } = routeApi.useRouteContext();
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const isXl = useBreakpoint("xl");

  const [editing, setEditing] = useState<Employee | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogKey, setDialogKey] = useState(0);

  const [deleting, setDeleting] = useState<Employee | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteKey, setDeleteKey] = useState(0);

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importKey, setImportKey] = useState(0);

  const { setParams, onSearch, resetFilters, hasFilter, inputKey } =
    useTableFilters<EmployeeListParams>({
      search,
      updateSearch: (updater, replace) =>
        navigate({
          search: updater,
          replace,
        }),
      filterKeys: ["q", "department_id", "level", "status", "without_approver"],
      searchKey: "q",
    });

  const {
    data: employees,
    isLoading,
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

  const { update, importEmployees } = useEmployeeMutations();

  const isCurrentEmployee = (employee: Employee) => employee.id === currentUser.employee_id;

  const isActiveOf = (employee: Employee) => {
    const variables = update.variables;

    const isSettling =
      variables?.id === employee.id && (update.isPending || (update.isSuccess && isFetching));

    return isSettling ? (variables.input.is_active ?? employee.is_active) : employee.is_active;
  };

  const handleToggle = (employee: Employee, isActive: boolean) => {
    if (isCurrentEmployee(employee)) return;

    update.mutate({
      id: employee.id,
      input: {
        employee_number: employee.employee_number,
        full_name: employee.full_name,
        department_id: employee.department?.id ?? "",
        level: employee.level,
        self_approve: employee.self_approve,
        approver_ids: employee.approvers.map((approver) => approver.id),
        is_active: isActive,
      },
    });
  };

  const openCreateDialog = () => {
    setEditing(null);
    setDialogKey((key) => key + 1);
    setIsDialogOpen(true);
  };

  const openEditDialog = (employee: Employee) => {
    setEditing(employee);
    setDialogKey((key) => key + 1);
    setIsDialogOpen(true);
  };

  const openDeleteDialog = (employee: Employee) => {
    if (isCurrentEmployee(employee)) return;

    setDeleting(employee);
    setDeleteKey((key) => key + 1);
    setIsDeleteOpen(true);
  };

  const openImportDialog = () => {
    setImportKey((key) => key + 1);
    setIsImportOpen(true);
  };

  const toolbar = (
    <div className={cn("flex min-w-0 flex-col gap-2.5 p-3", isXl && "xl:flex-row xl:items-center")}>
      <Input
        key={inputKey}
        type="search"
        defaultValue={search.q}
        onChange={(event) => onSearch(event.target.value)}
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
            setParams({
              department_id: fromFilterValue(value),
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
            setParams({
              level: fromFilterValue<EmployeeLevel>(value),
            })
          }
        />

        <OptionSelect
          label="Filter status"
          className={cn("col-span-1 w-full min-w-0", isXl && "xl:w-36 xl:shrink-0")}
          value={search.status ?? ALL}
          options={[{ value: ALL, label: "Semua status" }, ...EMPLOYEE_STATUS_OPTIONS]}
          onChange={(value) =>
            setParams({
              status: fromFilterValue<"active" | "inactive">(value),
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
                <Toggle
                  pressed={Boolean(search.without_approver)}
                  onPressedChange={(pressed) =>
                    setParams({ without_approver: pressed ? true : undefined })
                  }
                  aria-label="Tampilkan karyawan yang belum ada atasan"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "icon" }),
                    "data-pressed:bg-accent data-pressed:text-accent-foreground",
                  )}
                >
                  <HugeiconsIcon icon={UserRemove01Icon} strokeWidth={2} />
                </Toggle>
              }
            />
            <TooltipContent side="top">Belum ada atasan</TooltipContent>
          </Tooltip>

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
            Kelola data karyawan dan atasannya. Klik baris untuk mengubah.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="outline" className="w-full sm:w-auto" onClick={openImportDialog}>
            <HugeiconsIcon icon={Upload01Icon} strokeWidth={2} />
            Impor Excel
          </Button>

          <Button className="w-full sm:w-auto" onClick={openCreateDialog}>
            Tambah karyawan
          </Button>
        </div>
      </div>

      <DataTable<Employee>
        className={cn(
          "min-w-245 table-fixed transition-opacity",
          isFetching && !isLoading && "opacity-70",
        )}
        data={[...(employees?.data ?? [])].sort(
          (a, b) => Number(isCurrentEmployee(b)) - Number(isCurrentEmployee(a)),
        )}
        isLoading={isFetching}
        getRowKey={(employee) => employee.id}
        toolbar={toolbar}
        onRowClick={openEditDialog}
        footer={
          employees && (
            <Pagination
              meta={employees.meta}
              onPageChange={(page) => setParams({ page }, { resetPage: false })}
            />
          )
        }
        columns={[
          {
            id: "name",
            header: "Karyawan",
            colClassName: "w-[13.75rem] sm:w-[15.625rem]",
            cell: (employee) => (
              <div className="min-w-0">
                <p className="truncate text-xsm font-medium">
                  {employee.full_name}
                  {isCurrentEmployee(employee) && (
                    <span className="ml-1.5 text-tiny font-normal text-muted-foreground">
                      (Anda)
                    </span>
                  )}
                </p>
                <p className="text-tiny tabular-nums text-muted-foreground">
                  {employee.employee_number}
                </p>
              </div>
            ),
          },
          {
            id: "department",
            header: "Departemen",
            colClassName: "w-[11.25rem]",
            cell: (employee) => (
              <span className="block truncate text-xsm">{employee.department?.name || "-"}</span>
            ),
          },
          {
            id: "level",
            header: "Level",
            colClassName: "w-[7.5rem]",
            cell: (employee) => <span className="text-xsm">{LEVEL_LABELS[employee.level]}</span>,
          },
          {
            id: "approver",
            header: "Atasan",
            colClassName: "w-[12.5rem]",
            cell: (employee) => {
              if (employee.approvers.length === 0) {
                if (employee.self_approve) {
                  return (
                    <span className="block cursor-default truncate text-xsm text-muted-foreground">
                      Setujui sendiri
                    </span>
                  );
                }

                return employee.level === "MANAGER" ? (
                  <span className="text-xsm text-muted-foreground">-</span>
                ) : (
                  <span className="text-xsm text-destructive">Belum diatur</span>
                );
              }

              const [first, ...rest] = employee.approvers;

              return (
                <div className="flex min-w-0 max-w-full items-center gap-1.5">
                  <span className="truncate text-xsm">{first.full_name}</span>

                  {rest.length > 0 && (
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <span className="shrink-0 cursor-default text-xxs font-medium text-muted-foreground">
                            +{rest.length}
                          </span>
                        }
                      />
                      <TooltipContent side="top">
                        <div className="flex flex-col gap-1">
                          {rest.map((approver) => (
                            <span key={approver.id}>{approver.full_name}</span>
                          ))}
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
              );
            },
          },
          {
            id: "account",
            header: "Akun",
            colClassName: "w-32",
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
            cell: (employee) => {
              const isSelf = isCurrentEmployee(employee);
              const isActive = isActiveOf(employee);

              return (
                <div
                  className="flex items-center gap-2"
                  onClick={(event) => event.stopPropagation()}
                >
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <span className="flex items-center">
                          <Switch
                            size="sm"
                            checked={isActive}
                            disabled={isSelf || update.isPending}
                            aria-label={
                              isSelf
                                ? "Akun sendiri tidak dapat dinonaktifkan"
                                : `${isActive ? "Nonaktifkan" : "Aktifkan"} karyawan ${employee.full_name}`
                            }
                            onCheckedChange={(checked) => handleToggle(employee, checked)}
                          />
                        </span>
                      }
                    />
                    <TooltipContent sideOffset={10}>
                      {isSelf
                        ? "Data sendiri tidak dapat dinonaktifkan"
                        : isActive
                          ? "Nonaktifkan"
                          : "Aktifkan"}
                    </TooltipContent>
                  </Tooltip>

                  <span className="text-xs text-muted-foreground">
                    {isActive ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
              );
            },
          },
          {
            id: "actions",
            header: <span className="sr-only">Aksi</span>,
            colClassName: "w-20",
            cell: (employee) => (
              <div
                className="flex items-center justify-end gap-1"
                onClick={(event) => event.stopPropagation()}
              >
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
                  <TooltipContent side="top">Ubah</TooltipContent>
                </Tooltip>

                {!isCurrentEmployee(employee) && (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Hapus ${employee.full_name}`}
                          onClick={() => openDeleteDialog(employee)}
                        >
                          <HugeiconsIcon
                            icon={Delete02Icon}
                            strokeWidth={2}
                            className="text-destructive"
                          />
                        </Button>
                      }
                    />
                    <TooltipContent side="top">Hapus</TooltipContent>
                  </Tooltip>
                )}
              </div>
            ),
          },
        ]}
      />

      <DeleteEmployeeDialog
        key={`employee-delete-${deleteKey}`}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        employee={deleting}
      />

      <EmployeeImportDialog
        key={`employee-import-${importKey}`}
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        onConfirm={async (rows) => {
          await importEmployees.mutateAsync(rows);
        }}
      />

      <EmployeeFormDialog
        key={dialogKey}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        employee={editing}
        currentUserId={currentUser.employee_id}
      />
    </div>
  );
};
