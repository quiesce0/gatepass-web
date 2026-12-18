import { useState } from "react";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";

type SetParamsOptions = {
  resetPage?: boolean;
  replace?: boolean;
};

type UseTableFiltersOptions<T extends object> = {
  search: T;
  updateSearch: (updater: (prev: T) => T, replace?: boolean) => void;
  filterKeys: readonly (keyof T)[];
  searchKey?: keyof T;
  pageKey?: keyof T;
  debounceMs?: number;
};

export const useTableFilters = <T extends object>({
  search,
  updateSearch,
  filterKeys,
  searchKey,
  pageKey = "page" as keyof T,
  debounceMs = 400,
}: UseTableFiltersOptions<T>) => {
  const [inputKey, setInputKey] = useState(0);

  const setParams = (
    params: Partial<T>,
    { resetPage = true, replace = true }: SetParamsOptions = {},
  ) => {
    updateSearch(
      (prev) =>
        ({
          ...prev,
          ...(resetPage ? { [pageKey]: undefined } : {}),
          ...params,
        }) as T,
      replace,
    );
  };

  const { debounced: onSearch, cancel: cancelSearch } = useDebouncedCallback((value: string) => {
    if (searchKey === undefined) return;

    setParams({
      [searchKey]: value.trim() || undefined,
    } as Partial<T>);
  }, debounceMs);

  const resetFilters = () => {
    cancelSearch();
    setInputKey((key) => key + 1);

    const clearedFilters = Object.fromEntries(
      filterKeys.map((key) => [key, undefined]),
    ) as Partial<T>;

    setParams(clearedFilters);
  };

  const hasFilter = filterKeys.some((key) => {
    const value = search[key];

    return value !== undefined && value !== null && value !== "";
  });

  return {
    setParams,
    onSearch,
    cancelSearch,
    resetFilters,
    hasFilter,
    inputKey,
  };
};
