import { Edit02Icon, LockPasswordIcon, RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useSuspenseQueries } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { Pagination } from "@/components/shared/table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import { ROLE_LABELS, USER_PAGE_SIZE, USER_STATUS_OPTIONS } from "../constants";
import { userListQuery, userOptionsQuery } from "../queries";
import type { RoleCode, User, UserListParams } from "../types";
import { OptionSelect } from "./option-select";
import { ResetPasswordDialog } from "./reset-password-dialog";
import { UserFormDialog } from "./user-form-dialog";

const routeApi = getRouteApi("/_authenticated/master/users");

const ALL = "all";

export const UsersPage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const [editing, setEditing] = useState<User | null | undefined>(undefined);
  const [resetting, setResetting] = useState<User | null>(null);
  const [searchKey, setSearchKey] = useState(0);

  const [{ data: users, isFetching, refetch }, { data: options }] =
    useSuspenseQueries({
      queries: [
        userListQuery({
          ...search,
          per_page: USER_PAGE_SIZE,
        }),
        userOptionsQuery(),
      ],
    });

  const hasFilter = Boolean(
    search.q || search.department_id || search.role || search.status,
  );

  const setFilter = (filter: UserListParams) =>
    navigate({
      search: (prev) => ({ ...prev, page: undefined, ...filter }),
      replace: true,
    });

  const { debounced: onSearch, cancel: cancelSearch } =
    useDebouncedCallback((value: string) => {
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

  const fromValue = <T extends string>(value: string) =>
    value === ALL ? undefined : (value as T);

  const toolbar = (
    <div className="flex flex-col gap-2 p-3 lg:flex-row lg:items-center">
      <Input
        key={searchKey}
        type="search"
        defaultValue={search.q}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Cari NIK atau nama"
        aria-label="Cari pengguna"
        className="lg:max-w-xs"
      />

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:ml-auto lg:flex">
        <OptionSelect
          label="Filter departemen"
          className="w-full lg:w-44"
          value={search.department_id ?? ALL}
          options={[
            { value: ALL, label: "Semua departemen" },
            ...options.departments.map((department) => ({
              value: department.id,
              label: department.name,
            })),
          ]}
          onChange={(value) =>
            setFilter({ department_id: fromValue(value) })
          }
        />

        <OptionSelect
          label="Filter role"
          className="w-full lg:w-40"
          value={search.role ?? ALL}
          options={[
            { value: ALL, label: "Semua role" },
            ...Object.entries(ROLE_LABELS).map(([value, label]) => ({
              value,
              label,
            })),
          ]}
          onChange={(value) =>
            setFilter({ role: fromValue<RoleCode>(value) })
          }
        />

        <OptionSelect
          label="Filter status"
          className="w-full lg:w-36"
          value={search.status ?? ALL}
          options={[
            { value: ALL, label: "Semua status" },
            ...USER_STATUS_OPTIONS,
          ]}
          onChange={(value) =>
            setFilter({
              status: fromValue<"active" | "inactive">(value),
            })
          }
        />
      </div>

      {hasFilter && (
        <Button variant="ghost" onClick={resetFilters}>
          Reset filter
        </Button>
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
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Pengguna</h1>
          <p className="text-sm text-muted-foreground">
            Kelola akun login karyawan. Klik baris untuk mengubah.
          </p>
        </div>

        <Button onClick={() => setEditing(null)}>Tambah akun</Button>
      </div>

      <DataTable<User>
        data={users.data}
        isLoading={isFetching}
        getRowKey={(user) => user.id}
        toolbar={toolbar}
        onRowClick={setEditing}
        footer={
          <Pagination
            meta={users.meta}
            onPageChange={(page) =>
              navigate({
                search: (prev) => ({ ...prev, page }),
              })
            }
          />
        }
        columns={[
          {
            id: "name",
            header: "Karyawan",
            cell: (user) => (
              <div className="min-w-0">
                <p className="truncate font-medium">{user.full_name}</p>
                <p className="text-xs tabular-nums text-muted-foreground">
                  {user.national_id}
                </p>
              </div>
            ),
          },
          {
            id: "email",
            header: "Email",
            cell: (user) => (
              <span className="text-sm text-muted-foreground">
                {user.email || "-"}
              </span>
            ),
          },
          {
            id: "department",
            header: "Departemen",
            cell: (user) => user.department?.name ?? "-",
          },
          {
            id: "roles",
            header: "Role",
            cell: (user) => (
              <div className="flex flex-wrap gap-1">
                {user.roles.map((role) => (
                  <Badge key={role.code} variant="secondary">
                    {ROLE_LABELS[role.code]}
                  </Badge>
                ))}
              </div>
            ),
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
              <div
                className="flex justify-end gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Ubah ${user.full_name}`}
                        onClick={() => setEditing(user)}
                      >
                        <HugeiconsIcon icon={Edit02Icon} strokeWidth={2} />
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
                        size="icon"
                        aria-label={`Reset password ${user.full_name}`}
                        onClick={() => setResetting(user)}
                      >
                        <HugeiconsIcon
                          icon={LockPasswordIcon}
                          strokeWidth={2}
                        />
                      </Button>
                    }
                  />
                  <TooltipContent side="top">
                    Reset password
                  </TooltipContent>
                </Tooltip>
              </div>
            ),
          },
        ]}
      />

      {editing !== undefined && (
        <UserFormDialog
          user={editing}
          onClose={() => setEditing(undefined)}
        />
      )}

      {resetting && (
        <ResetPasswordDialog
          user={resetting}
          onClose={() => setResetting(null)}
        />
      )}
    </div>
  );
};
