import {
  Delete02Icon,
  Edit03Icon,
  FilterRemoveIcon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { OptionSelect } from "@/components/shared/option-select";
import { Pagination } from "@/components/shared/table-pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { useTableFilters } from "@/hooks/use-table-filters";
import { DEPARTMENT_PAGE_SIZE, DEPARTMENT_STATUS_OPTIONS } from "../constants";
import { useDepartmentMutations } from "../hooks/use-department-mutations";
import { departmentListQuery } from "../queries";
import type { Department, DepartmentListParams } from "../types";
import { DeleteDepartmentDialog } from "./delete-department-dialog";
import { DepartmentFormDialog } from "./department-form-dialog";
import { fromFilterValue } from "@/lib/utils/filter";

const routeApi = getRouteApi("/_authenticated/master/departments");

const ALL = "all";

export const DepartmentsPage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const isXl = useBreakpoint("xl");

  const [editing, setEditing] = useState<Department | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formDialogKey, setFormDialogKey] = useState(0);

  const [deleting, setDeleting] = useState<Department | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const { update } = useDepartmentMutations();

  const { setParams, onSearch, resetFilters, hasFilter, inputKey } =
    useTableFilters<DepartmentListParams>({
      search,
      updateSearch: (updater, replace) =>
        navigate({
          search: updater,
          replace,
        }),
      filterKeys: ["q", "status"],
      searchKey: "q",
    });

  const {
    data: departments,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    ...departmentListQuery({
      ...search,
      per_page: DEPARTMENT_PAGE_SIZE,
    }),
    placeholderData: keepPreviousData,
  });

  const isActiveOf = (department: Department) => {
    const variables = update.variables;

    const isSettling =
      variables?.id === department.id && (update.isPending || (update.isSuccess && isFetching));

    return isSettling ? (variables.input.is_active ?? department.is_active) : department.is_active;
  };

  const handleToggle = (department: Department, isActive: boolean) => {
    update.mutate({
      id: department.id,
      input: {
        is_active: isActive,
      },
    });
  };

  const openCreateDialog = () => {
    setEditing(null);
    setFormDialogKey((key) => key + 1);
    setIsFormOpen(true);
  };

  const openEditDialog = (department: Department) => {
    setEditing(department);
    setFormDialogKey((key) => key + 1);
    setIsFormOpen(true);
  };

  const openDeleteDialog = (department: Department) => {
    setDeleting(department);
    setIsDeleteOpen(true);
  };

  const toolbar = (
    <div className={cn("flex min-w-0 flex-col gap-2.5 p-3", isXl && "xl:flex-row xl:items-center")}>
      <Input
        key={inputKey}
        type="search"
        defaultValue={search.q}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Cari nama departemen"
        aria-label="Cari departemen"
        className="w-full min-w-0 xl:max-w-xs"
      />

      <div
        className={cn(
          "grid min-w-0 grid-cols-[minmax(0,1fr)_auto_auto] gap-2",
          isXl && "xl:flex xl:flex-1 xl:items-center xl:justify-end",
        )}
      >
        <OptionSelect
          label="Filter status"
          className={cn("w-full min-w-0", isXl && "xl:w-36 xl:shrink-0")}
          value={search.status ?? ALL}
          options={[{ value: ALL, label: "Semua status" }, ...DEPARTMENT_STATUS_OPTIONS]}
          onChange={(value) =>
            setParams({
              status: fromFilterValue<"active" | "inactive">(value),
            })
          }
        />

        <div
          className={cn(
            "col-span-2 flex items-center justify-end gap-1.5",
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
                  aria-label="Refresh daftar departemen"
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
          <h1 className="text-lg font-semibold tracking-tight">Departemen</h1>
          <p className="text-sm text-muted-foreground">
            Kelola daftar departemen. Klik baris untuk mengubah.
          </p>
        </div>

        <Button className="w-full sm:w-auto" onClick={openCreateDialog}>
          Tambah departemen
        </Button>
      </div>

      <DataTable<Department>
        className={cn(
          "min-w-150 table-fixed transition-opacity",
          isFetching && !isLoading && "opacity-70",
        )}
        data={departments?.data ?? []}
        isLoading={isFetching}
        getRowKey={(department) => department.id}
        toolbar={toolbar}
        onRowClick={openEditDialog}
        footer={
          departments && (
            <Pagination
              meta={departments.meta}
              onPageChange={(page) => setParams({ page }, { resetPage: false })}
            />
          )
        }
        columns={[
          {
            id: "name",
            header: "Departemen",
            colClassName: "w-[13.75rem]",
            cell: (department) => (
              <span className="block truncate text-xsm font-medium">{department.name}</span>
            ),
          },
          {
            id: "employees",
            header: "Karyawan",
            colClassName: "w-28",
            cell: (department) => (
              <span className="text-xsm tabular-nums">{department.employees_count ?? 0}</span>
            ),
          },
          {
            id: "status",
            header: "Status",
            colClassName: "w-28",
            cell: (department) => (
              <div
                className="flex items-center gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <span className="flex items-center">
                        <Switch
                          size="sm"
                          checked={isActiveOf(department)}
                          disabled={update.isPending}
                          aria-label={`${isActiveOf(department) ? "Nonaktifkan" : "Aktifkan"} departemen ${department.name}`}
                          onCheckedChange={(checked) => handleToggle(department, checked)}
                        />
                      </span>
                    }
                  />
                  <TooltipContent sideOffset={10}>
                    {isActiveOf(department) ? "Nonaktifkan" : "Aktifkan"}
                  </TooltipContent>
                </Tooltip>
                <span className="text-xs text-muted-foreground">
                  {isActiveOf(department) ? "Aktif" : "Nonaktif"}
                </span>
              </div>
            ),
          },
          {
            id: "actions",
            header: <span className="sr-only">Aksi</span>,
            colClassName: "w-20",
            cell: (department) => (
              <div
                className="flex items-center justify-end gap-1"
                onClick={(e) => e.stopPropagation()}
              >

                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Ubah ${department.name}`}
                        onClick={() => openEditDialog(department)}
                      >
                        <HugeiconsIcon icon={Edit03Icon} strokeWidth={2} />
                      </Button>
                    }
                  />
                  <TooltipContent side="top">Ubah</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Hapus ${department.name}`}
                        onClick={() => openDeleteDialog(department)}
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
              </div>
            ),
          },
        ]}
      />

      <DepartmentFormDialog
        key={`department-form-${formDialogKey}`}
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        department={editing}
      />

      <DeleteDepartmentDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        department={deleting}
      />
    </div>
  );
};
