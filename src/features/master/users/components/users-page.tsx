import {
  Delete02Icon,
  Edit03Icon,
  FilterRemoveIcon,
  RefreshIcon,
  ResetPasswordIcon,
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
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { useTableFilters } from "@/hooks/use-table-filters";
import { fromFilterValue } from "@/lib/utils/filter";
import { ROLE_LABELS, USER_PAGE_SIZE, USER_STATUS_OPTIONS } from "../constants";
import { useUserMutations } from "../hooks/use-user-mutations";
import { userListQuery, userOptionsQuery } from "../queries";
import type { RoleCode, User, UserListParams } from "../types";
import { DeleteUserDialog } from "./delete-user-dialog";
import { ResetPasswordDialog } from "./reset-password-dialog";
import { UserFormDialog } from "./user-form-dialog";

const routeApi = getRouteApi("/_authenticated/master/users");

const ALL = "all";

export const UsersPage = () => {
  const { user: currentUser } = routeApi.useRouteContext();
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const isXl = useBreakpoint("xl");

  const [editing, setEditing] = useState<User | null>(null);
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [userDialogKey, setUserDialogKey] = useState(0);

  const [resetting, setResetting] = useState<User | null>(null);
  const [isResetPasswordDialogOpen, setIsResetPasswordDialogOpen] = useState(false);
  const [resetDialogKey, setResetDialogKey] = useState(0);

  const [deleting, setDeleting] = useState<User | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const { setParams, onSearch, resetFilters, hasFilter, inputKey } =
    useTableFilters<UserListParams>({
      search,
      updateSearch: (updater, replace) =>
        navigate({
          search: updater,
          replace,
        }),
      filterKeys: ["q", "department_id", "role", "status"],
      searchKey: "q",
    });

  const {
    data: users,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    ...userListQuery({
      ...search,
      per_page: USER_PAGE_SIZE,
    }),
    placeholderData: keepPreviousData,
  });

  const { data: options } = useSuspenseQuery(userOptionsQuery());

  const { update } = useUserMutations();

  const isCurrentUser = (target: User) => target.id === currentUser.id;

  const isActiveOf = (target: User) => {
    const variables = update.variables;

    const isSettling =
      variables?.id === target.id && (update.isPending || (update.isSuccess && isFetching));

    return isSettling ? (variables.input.is_active ?? target.is_active) : target.is_active;
  };

  const handleToggle = (target: User, isActive: boolean) => {
    if (isCurrentUser(target)) return;

    update.mutate({
      id: target.id,
      input: {
        email: target.email ?? "",
        roles: target.roles.map((role) => role.code),
        is_active: isActive,
      },
    });
  };

  const openCreateDialog = () => {
    setEditing(null);
    setUserDialogKey((key) => key + 1);
    setIsUserDialogOpen(true);
  };

  const openEditDialog = (target: User) => {
    setEditing(target);
    setUserDialogKey((key) => key + 1);
    setIsUserDialogOpen(true);
  };

  const openResetPasswordDialog = (target: User) => {
    setResetting(target);
    setResetDialogKey((key) => key + 1);
    setIsResetPasswordDialogOpen(true);
  };

  const openDeleteDialog = (target: User) => {
    if (isCurrentUser(target)) return;

    setDeleting(target);
    setIsDeleteDialogOpen(true);
  };

  const toolbar = (
    <div className="flex min-w-0 flex-col gap-2.5 p-3 xl:flex-row xl:items-center">
      <Input
        key={inputKey}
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
          onChange={(value) =>
            setParams({
              department_id: fromFilterValue(value),
            })
          }
        />

        <OptionSelect
          label="Filter role"
          className="col-span-1 w-full min-w-0 xl:w-40 xl:shrink-0"
          value={search.role ?? ALL}
          options={[
            { value: ALL, label: "Semua role" },
            ...Object.entries(ROLE_LABELS).map(([value, label]) => ({
              value,
              label,
            })),
          ]}
          onChange={(value) =>
            setParams({
              role: fromFilterValue<RoleCode>(value),
            })
          }
        />

        <OptionSelect
          label="Filter status"
          className="col-span-1 w-full min-w-0 xl:w-36 xl:shrink-0"
          value={search.status ?? ALL}
          options={[{ value: ALL, label: "Semua status" }, ...USER_STATUS_OPTIONS]}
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
        className={cn(
          "min-w-255 table-fixed transition-opacity",
          isFetching && !isLoading && "opacity-70",
        )}
        data={[...(users?.data ?? [])].sort(
          (a, b) => Number(isCurrentUser(b)) - Number(isCurrentUser(a)),
        )}
        isLoading={isFetching}
        getRowKey={(target) => target.id}
        toolbar={toolbar}
        onRowClick={openEditDialog}
        footer={
          users && (
            <Pagination
              meta={users.meta}
              onPageChange={(page) =>
                setParams({ page } as Partial<UserListParams>, {
                  resetPage: false,
                })
              }
            />
          )
        }
        columns={[
          {
            id: "name",
            header: "Karyawan",
            colClassName: "w-[13.75rem] sm:w-[15.625rem]",
            cell: (target) => (
              <div className="min-w-0">
                <p className="truncate text-xsm font-medium">
                  {target.full_name}
                  {isCurrentUser(target) && (
                    <span className="ml-1.5 text-tiny font-normal text-muted-foreground">
                      (Anda)
                    </span>
                  )}
                </p>
                <p className="text-tiny tabular-nums text-muted-foreground">
                  {target.employee_number}
                </p>
              </div>
            ),
          },
          {
            id: "email",
            header: "Email",
            colClassName: "w-[12.5rem]",
            cell: (target) => (
              <span className="block truncate text-xsm text-muted-foreground">
                {target.email || "-"}
              </span>
            ),
          },
          {
            id: "department",
            header: "Departemen",
            colClassName: "w-[11.25rem]",
            cell: (target) => (
              <span className="block truncate text-xsm">{target.department?.name || "-"}</span>
            ),
          },
          {
            id: "roles",
            header: "Role",
            colClassName: "w-[10rem]",
            className: "whitespace-normal",
            cell: (target) => {
              const visibleRoles = target.roles.slice(0, 2);
              const remainingRoles = target.roles.slice(2);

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
            cell: (target) => {
              const isSelf = isCurrentUser(target);
              const isActive = isActiveOf(target);

              return (
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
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
                                : `${isActive ? "Nonaktifkan" : "Aktifkan"} akun ${target.full_name}`
                            }
                            onCheckedChange={(checked) => handleToggle(target, checked)}
                          />
                        </span>
                      }
                    />
                    <TooltipContent sideOffset={10}>
                      {isSelf
                        ? "Akun sendiri tidak dapat dinonaktifkan"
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
            colClassName: "w-28",
            cell: (target) => (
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
                        aria-label={`Ubah ${target.full_name}`}
                        onClick={() => openEditDialog(target)}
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
                        aria-label={`Reset password ${target.full_name}`}
                        onClick={() => openResetPasswordDialog(target)}
                      >
                        <HugeiconsIcon icon={ResetPasswordIcon} strokeWidth={2} />
                      </Button>
                    }
                  />
                  <TooltipContent>Reset password</TooltipContent>
                </Tooltip>

                {!isCurrentUser(target) && (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Hapus ${target.full_name}`}
                          onClick={() => openDeleteDialog(target)}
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

      <UserFormDialog
        key={`user-form-${userDialogKey}`}
        open={isUserDialogOpen}
        onOpenChange={setIsUserDialogOpen}
        user={editing}
        currentUser={currentUser}
      />

      <DeleteUserDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        user={deleting}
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
