import { useMemo, type MouseEvent } from "react";
import {
  Pagination as ShadcnPagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "cn";
import type { PaginationProps } from "@/types/components/pagination";
import { formatNumber } from "@/lib/utils/number";
import { getPageItems } from "@/lib/utils/pagination";

export const Pagination = ({ meta, onPageChange, siblingCount = 1 }: PaginationProps) => {
  const { current_page: current, last_page: last, total } = meta;

  const items = useMemo(
    () => getPageItems(current, last, siblingCount),
    [current, last, siblingCount],
  );

  if (total === 0) return null;

  const go =
    (page: number, disabled = false) =>
    (e: MouseEvent) => {
      e.preventDefault();
      if (disabled || page === current) return;
      onPageChange(page);
    };

  const isFirst = current <= 1;
  const isLast = current >= last;

  return (
    <div className="flex flex-col items-center gap-3 px-4 py-2.5 sm:flex-row sm:justify-between">
      <p className="text-xs tabular-nums text-muted-foreground">
        {formatNumber(total)} data
        <span className="sm:hidden">
          {" "}
          · Hal. {formatNumber(current)} dari {formatNumber(last)}
        </span>
      </p>

      <ShadcnPagination aria-label="Paginasi" className="mx-0 w-auto justify-end">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              text="Sebelumnya"
              aria-label="Halaman sebelumnya"
              aria-disabled={isFirst}
              tabIndex={isFirst ? -1 : undefined}
              className={cn(isFirst && "pointer-events-none opacity-50")}
              onClick={go(current - 1, isFirst)}
            />
          </PaginationItem>

          {items.map((item, position) => {
            if (typeof item === "number") {
              return (
                <PaginationItem key={`page-${item}`} className="hidden sm:block">
                  <PaginationLink
                    href="#"
                    isActive={item === current}
                    className="tabular-nums"
                    aria-label={`Halaman ${item}`}
                    onClick={go(item)}
                  >
                    {formatNumber(item)}
                  </PaginationLink>
                </PaginationItem>
              );
            }

            const previousPage = items[position - 1];
            const nextPage = items[position + 1];

            return (
              <PaginationItem
                key={`ellipsis-${previousPage}-${nextPage}`}
                className="hidden sm:block"
              >
                <PaginationEllipsis />
              </PaginationItem>
            );
          })}

          <PaginationItem>
            <PaginationNext
              href="#"
              text="Berikutnya"
              aria-label="Halaman berikutnya"
              aria-disabled={isLast}
              tabIndex={isLast ? -1 : undefined}
              className={cn(isLast && "pointer-events-none opacity-50")}
              onClick={go(current + 1, isLast)}
            />
          </PaginationItem>
        </PaginationContent>
      </ShadcnPagination>
    </div>
  );
};
