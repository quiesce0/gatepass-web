import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  Delete02Icon,
  Edit02Icon,
  FilterRemoveIcon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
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
import { OptionSelect } from "../../users/components/option-select";
import { DEPARTMENT_PAGE_SIZE, DEPARTMENT_STATUS_OPTIONS } from "../constants";
import { departmentListQuery } from "../queries";
import type { Department, DepartmentListParams } from "../types";
import { DeleteDepartmentDialog } from "./delete-department-dialog";
import { DepartmentFormDialog } from "./department-form-dialog";

const routeApi = getRouteApi("/_authenticated/master/departments");

const ALL = "all";

export const DepartmentsPage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const [editing, setEditing] = useState<Department | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [deleting, setDeleting] = useState<Department | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [searchKey, setSearchKey] = useState(0);

  const {
    data: departments,
    isFetching,
    refetch,
  } = useQuery({
    ...departmentListQuery({
      ...search,
      per_page: DEPARTMENT_PAGE_SIZE,
    }),
    placeholderData: keepPreviousData,
  });

  const hasFilter = Boolean(search.q || search.status);

  const setFilter = (filter: DepartmentListParams) =>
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
      status: undefined,
    });
  };

  const fromValue = <T extends string>(value: string) => (value === ALL ? undefined : (value as T));

  const openCreateDialog = () => {
    setEditing(null);
    setIsFormOpen(true);
  };

  const openEditDialog = (department: Department) => {
    setEditing(department);
    setIsFormOpen(true);
  };

  const openDeleteDialog = (department: Department) => {
    setDeleting(department);
    setIsDeleteOpen(true);
  };

  const toolbar = (
    <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
      <Input
        key={searchKey}
        type="search"
        defaultValue={search.q}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Cari nama departemen"
        aria-label="Cari departemen"
        className="w-full sm:max-w-xs"
      />

      <div className="flex items-center gap-2 sm:ml-auto">
        <OptionSelect
          label="Filter status"
          className="w-full sm:w-36"
          value={search.status ?? ALL}
          options={[{ value: ALL, label: "Semua status" }, ...DEPARTMENT_STATUS_OPTIONS]}
          onChange={(value) => setFilter({ status: fromValue<"active" | "inactive">(value) })}
        />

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
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight">Departemen</h1>
          <p className="text-sm text-muted-foreground">
            Kelola daftar departemen. Atasan diatur dari menu Karyawan. Klik baris untuk mengubah.
          </p>
        </div>

        <Button className="w-full sm:w-auto" onClick={openCreateDialog}>
          Tambah departemen
        </Button>
      </div>

      <DataTable<Department>
        className="min-w-200 table-fixed"
        data={departments?.data ?? []}
        isLoading={isFetching}
        getRowKey={(department) => department.id}
        toolbar={toolbar}
        onRowClick={openEditDialog}
        footer={
          departments && (
            <Pagination
              meta={departments.meta}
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
            header: "Departemen",
            colClassName: "w-[220px]",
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
            id: "approvers",
            header: "Atasan",
            colClassName: "w-[280px]",
            cell: (department) => (
              <span className="block truncate text-xsm text-muted-foreground">
                {department.approvers?.map((approver) => approver.full_name).join(", ") || "-"}
              </span>
            ),
          },
          {
            id: "status",
            header: "Status",
            colClassName: "w-28",
            cell: (department) => (
              <Badge variant={department.is_active ? "success" : "destructive"}>
                {department.is_active ? "Aktif" : "Nonaktif"}
              </Badge>
            ),
          },
          {
            id: "actions",
            header: <span className="sr-only">Aksi</span>,
            colClassName: "w-20",
            cell: (department) => (
              <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Ubah ${department.name}`}
                        onClick={() => openEditDialog(department)}
                      >
                        <HugeiconsIcon icon={Edit02Icon} strokeWidth={2} />
                      </Button>
                    }
                  />
                  <TooltipContent side="top">Ubah departemen</TooltipContent>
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
                        <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
                      </Button>
                    }
                  />
                  <TooltipContent side="top">Hapus departemen</TooltipContent>
                </Tooltip>
              </div>
            ),
          },
        ]}
      />

      <DepartmentFormDialog
        key={editing?.id ?? "create"}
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
