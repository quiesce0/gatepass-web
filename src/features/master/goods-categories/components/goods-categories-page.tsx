import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  Delete02Icon,
  Edit03Icon,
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
import { GOODS_CATEGORY_PAGE_SIZE, GOODS_CATEGORY_STATUS_OPTIONS } from "../constants";
import { goodsCategoryListQuery } from "../queries";
import type { GoodsCategory, GoodsCategoryListParams } from "../types";
import { DeleteGoodsCategoryDialog } from "./delete-goods-category-dialog";
import { GoodsCategoryFormDialog } from "./goods-category-form-dialog";

const routeApi = getRouteApi("/_authenticated/master/goods-categories");

const ALL = "all";

export const GoodsCategoriesPage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();

  const [editing, setEditing] = useState<GoodsCategory | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [deleting, setDeleting] = useState<GoodsCategory | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [searchKey, setSearchKey] = useState(0);

  const {
    data: categories,
    isFetching,
    refetch,
  } = useQuery({
    ...goodsCategoryListQuery({
      ...search,
      per_page: GOODS_CATEGORY_PAGE_SIZE,
    }),
    placeholderData: keepPreviousData,
  });

  const hasFilter = Boolean(search.q || search.status);

  const setFilter = (filter: GoodsCategoryListParams) =>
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

  const openEditDialog = (category: GoodsCategory) => {
    setEditing(category);
    setIsFormOpen(true);
  };

  const openDeleteDialog = (category: GoodsCategory) => {
    setDeleting(category);
    setIsDeleteOpen(true);
  };

  const toolbar = (
    <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
      <Input
        key={searchKey}
        type="search"
        defaultValue={search.q}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Cari nama kategori"
        aria-label="Cari kategori"
        className="w-full sm:max-w-xs"
      />

      <div className="flex items-center gap-2 sm:ml-auto">
        <OptionSelect
          label="Filter status"
          className="w-full sm:w-36"
          value={search.status ?? ALL}
          options={[{ value: ALL, label: "Semua status" }, ...GOODS_CATEGORY_STATUS_OPTIONS]}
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
                aria-label="Refresh daftar kategori"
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
          <h1 className="text-lg font-semibold tracking-tight">Kategori Barang</h1>
          <p className="text-sm text-muted-foreground">
            Kelola kategori izin barang dan warnanya. Klik baris untuk mengubah.
          </p>
        </div>

        <Button className="w-full sm:w-auto" onClick={openCreateDialog}>
          Tambah kategori
        </Button>
      </div>

      <DataTable<GoodsCategory>
        className="min-w-245 table-fixed"
        data={categories?.data ?? []}
        isLoading={isFetching}
        getRowKey={(category) => category.id}
        toolbar={toolbar}
        onRowClick={openEditDialog}
        footer={
          categories && (
            <Pagination
              meta={categories.meta}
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
            header: "Kategori",
            colClassName: "w-[280px]",
            cell: (category) => (
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="size-4 shrink-0 rounded-full border border-black/10"
                  style={{ backgroundColor: category.color }}
                  aria-hidden
                />

                <div className="min-w-0">
                  <p className="truncate text-xsm font-medium">{category.name}</p>
                  {category.description && (
                    <p className="truncate text-tiny text-muted-foreground">
                      {category.description}
                    </p>
                  )}
                </div>
              </div>
            ),
          },
          {
            id: "color",
            header: "Warna",
            colClassName: "w-[150px]",
            cell: (category) => (
              <div className="flex flex-col">
                <span className="text-xsm tabular-nums">{category.color}</span>
                <span className="text-tiny text-muted-foreground">
                  {category.custom_color ? "Kustom" : "Bawaan"}
                </span>
              </div>
            ),
          },
          {
            id: "vehicle",
            header: "Kendaraan",
            colClassName: "w-28",
            cell: (category) => (
              <span className="text-xsm text-muted-foreground">
                {category.requires_vehicle ? "Wajib" : "-"}
              </span>
            ),
          },
          {
            id: "used",
            header: "Dipakai",
            colClassName: "w-24",
            cell: (category) => (
              <span className="text-xsm tabular-nums">{category.permits_count ?? 0}</span>
            ),
          },
          {
            id: "status",
            header: "Status",
            colClassName: "w-28",
            cell: (category) => (
              <Badge variant={category.is_active ? "success" : "destructive"}>
                {category.is_active ? "Aktif" : "Nonaktif"}
              </Badge>
            ),
          },
          {
            id: "actions",
            header: <span className="sr-only">Aksi</span>,
            colClassName: "w-20",
            cell: (category) => (
              <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Ubah ${category.name}`}
                        onClick={() => openEditDialog(category)}
                      >
                        <HugeiconsIcon icon={Edit03Icon} strokeWidth={2} />
                      </Button>
                    }
                  />
                  <TooltipContent side="top">Ubah kategori</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Hapus ${category.name}`}
                        onClick={() => openDeleteDialog(category)}
                      >
                        <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
                      </Button>
                    }
                  />
                  <TooltipContent side="top">Hapus kategori</TooltipContent>
                </Tooltip>
              </div>
            ),
          },
        ]}
      />

      <GoodsCategoryFormDialog
        key={editing?.id ?? "create"}
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        category={editing}
      />

      <DeleteGoodsCategoryDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        category={deleting}
      />
    </div>
  );
};
