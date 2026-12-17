import {
  Edit03Icon,
  FilterRemoveIcon,
  RefreshIcon,
  ResetPasswordIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { OptionSelect } from "@/components/shared/option-select";
import { Pagination } from "@/components/shared/table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import { ROLE_LABELS, USER_PAGE_SIZE, USER_STATUS_OPTIONS } from "../constants";
import { userListQuery, userOptionsQuery } from "../queries";
import type { RoleCode, User, UserListParams } from "../types";
import { ResetPasswordDialog } from "./reset-password-dialog";
import { UserFormDialog } from "./user-form-dialog";

const routeApi = getRouteApi("/_authenticated/master/users");

const ALL = "all";

export const UsersPage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const isXl = useBreakpoint("xl");

  const [editing, setEditing] = useState<User | null>(null);
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [userDialogKey, setUserDialogKey] = useState(0);

  const [resetting, setResetting] = useState<User | null>(null);
  const [isResetPasswordDialogOpen, setIsResetPasswordDialogOpen] = useState(false);
  const [resetDialogKey, setResetDialogKey] = useState(0);

  const [searchKey, setSearchKey] = useState(0);

  const {
    data: users,
    isFetching,
    refetch,
  } = useQuery(userListQuery({ ...search, per_page: USER_PAGE_SIZE }));

  const { data: options } = useSuspenseQuery(userOptionsQuery());

  const hasFilter = Boolean(search.q || search.department_id || search.role || search.status);

  const setFilter = (filter: UserListParams) =>
    navigate({
      search: (prev) => ({ ...prev, page: undefined, ...filter }),
      replace: true,
    });

  const { debounced: onSearch, cancel: cancelSearch } = useDebouncedCallback((value: string) => {
    setFilter({ q: value.trim() || undefined });
  }, 400);

  const resetFilters = () => {
    cancelSearch();
    setSearchKey((key) => key + 1);

    setFilter({
      q: undefined,
      department_id: undefined,
      role: undefined,
      status: undefined,
    });
  };

  const fromValue = <T extends string>(value: string) => (value === ALL ? undefined : (value as T));

  const openCreateDialog = () => {
    setEditing(null);
    setUserDialogKey((key) => key + 1);
    setIsUserDialogOpen(true);
  };

  const openEditDialog = (user: User) => {
    setEditing(user);
    setUserDialogKey((key) => key + 1);
    setIsUserDialogOpen(true);
  };

  const openResetPasswordDialog = (user: User) => {
    setResetting(user);
    setResetDialogKey((key) => key + 1);
    setIsResetPasswordDialogOpen(true);
  };

  const toolbar = (
    <div className="flex min-w-0 flex-col gap-2.5 p-3 xl:flex-row xl:items-center">
      <Input
        key={searchKey}
        type="search"
        defaultValue={search.q}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Cari NIK atau nama"
        aria-label="Cari pengguna"
        className="w-full min-w-0 xl:max-w-xs"
      />

      <div
        className={cn(
          "grid min-w-0 gap-2",
          isXl
            ? "xl:flex xl:flex-1 xl:items-center xl:justify-end"
            : "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto]",
        )}
      >
        <OptionSelect
          label="Filter departemen"
          className="col-span-4 w-full min-w-0 xl:col-span-1 xl:w-44 xl:shrink-0"
          value={search.department_id ?? ALL}
          options={[
            { value: ALL, label: "Semua departemen" },
            ...options.departments.map((department) => ({
              value: department.id,
              label: department.name,
            })),
          ]}
          onChange={(value) => setFilter({ department_id: fromValue(value) })}
        />

        <OptionSelect
          label="Filter role"
          className="col-span-1 w-full min-w-0 xl:w-40 xl:shrink-0"
          value={search.role ?? ALL}
          options={[
            { value: ALL, label: "Semua role" },
            ...Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label })),
          ]}
          onChange={(value) => setFilter({ role: fromValue<RoleCode>(value) })}
        />

        <OptionSelect
          label="Filter status"
          className="col-span-1 w-full min-w-0 xl:w-36 xl:shrink-0"
          value={search.status ?? ALL}
          options={[{ value: ALL, label: "Semua status" }, ...USER_STATUS_OPTIONS]}
          onChange={(value) => setFilter({ status: fromValue<"active" | "inactive">(value) })}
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
                  aria-label="Refresh daftar pengguna"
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
          <h1 className="text-lg font-semibold tracking-tight">Pengguna</h1>
          <p className="text-sm text-muted-foreground">
            Kelola akun login karyawan. Klik baris untuk mengubah.
          </p>
        </div>

        <Button className="w-full sm:w-auto" onClick={openCreateDialog}>
          Tambah akun
        </Button>
      </div>

      <DataTable<User>
        className="min-w-245 table-fixed"
        data={users?.data ?? []}
        isLoading={isFetching}
        getRowKey={(user) => user.id}
        toolbar={toolbar}
        onRowClick={openEditDialog}
        footer={
          users && (
            <Pagination
              meta={users.meta}
              onPageChange={(page) => navigate({ search: (prev) => ({ ...prev, page }) })}
            />
          )
        }
        columns={[
          {
            id: "name",
            header: "Karyawan",
            colClassName: "w-[220px] sm:w-[250px]",
            cell: (user) => (
              <div className="min-w-0">
                <p className="truncate text-xsm font-medium">{user.full_name}</p>
                <p className="text-tiny tabular-nums text-muted-foreground">{user.national_id}</p>
              </div>
            ),
          },
          {
            id: "email",
            header: "Email",
            colClassName: "w-[200px]",
            cell: (user) => (
              <span className="block truncate text-xsm text-muted-foreground">
                {user.email || "-"}
              </span>
            ),
          },
          {
            id: "department",
            header: "Departemen",
            colClassName: "w-[180px]",
            cell: (user) => (
              <span className="block truncate text-xsm">{user.department?.name || "-"}</span>
            ),
          },
          {
            id: "roles",
            header: "Role",
            colClassName: "w-[160px]",
            className: "whitespace-normal",
            cell: (user) => {
              const visibleRoles = user.roles.slice(0, 2);
              const remainingRoles = user.roles.slice(2);

              return (
                <div className="flex flex-col items-start gap-0 text-xs leading-3.5">
                  {visibleRoles.map((role, index) => (
                    <div
                      key={role.code}
                      className={cn(
                        "flex min-w-0 max-w-full items-center gap-1.5",
                        index === 0 && "font-medium",
                        index > 0 && "text-muted-foreground",
                      )}
                    >
                      <span className="truncate">{ROLE_LABELS[role.code]}</span>

                      {index === 0 && remainingRoles.length > 0 && (
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <span className="shrink-0 cursor-default text-xxs font-medium text-muted-foreground">
                                +{remainingRoles.length}
                              </span>
                            }
                          />
                          <TooltipContent side="top">
                            <div className="flex flex-col gap-1">
                              {remainingRoles.map((remaining) => (
                                <span key={remaining.code}>{ROLE_LABELS[remaining.code]}</span>
                              ))}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  ))}
                </div>
              );
            },
          },
          {
            id: "status",
            header: "Status",
            colClassName: "w-28",
            cell: (user) => (
              <Badge variant={user.is_active ? "success" : "destructive"}>
                {user.is_active ? "Aktif" : "Nonaktif"}
              </Badge>
            ),
          },
          {
            id: "actions",
            header: <span className="sr-only">Aksi</span>,
            colClassName: "w-20",
            cell: (user) => (
              <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Ubah ${user.full_name}`}
                        onClick={() => openEditDialog(user)}
                      >
                        <HugeiconsIcon icon={Edit03Icon} strokeWidth={2} />
                      </Button>
                    }
                  />
                  <TooltipContent side="top">Ubah pengguna</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Reset password ${user.full_name}`}
                        onClick={() => openResetPasswordDialog(user)}
                      >
                        <HugeiconsIcon icon={ResetPasswordIcon} strokeWidth={2} />
                      </Button>
                    }
                  />
                  <TooltipContent side="top">Reset password</TooltipContent>
                </Tooltip>
              </div>
            ),
          },
        ]}
      />

      <UserFormDialog
        key={`user-form-${userDialogKey}`}
        open={isUserDialogOpen}
        onOpenChange={setIsUserDialogOpen}
        user={editing}
      />

      <ResetPasswordDialog
        key={`reset-password-${resetDialogKey}`}
        open={isResetPasswordDialogOpen}
        onOpenChange={setIsResetPasswordDialogOpen}
        user={resetting}
      />
    </div>
  );
};
