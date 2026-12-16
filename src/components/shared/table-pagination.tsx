import type { MouseEvent } from "react";
import {
  Pagination as PaginationRoot,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import type { PaginationProps } from "@/types/components/pagination";
import { formatNumber } from "@/lib/utils/number";
import { getPageItems } from "@/lib/utils/pagination";

function Pagination({ meta, onPageChange, siblingCount = 1 }: PaginationProps) {
  const { current_page: current, last_page: last, total } = meta;

  if (total === 0) return null;

  const items = getPageItems(current, last, siblingCount);
  const isFirst = current <= 1;
  const isLast = current >= last;

  const handlePageChange = (page: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();

    if (page === current || page < 1 || page > last) return;

    onPageChange(page);
  };

  return (
    <div
      data-slot="table-pagination"
      className="flex min-w-0 flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4"
    >
      <div className="flex min-w-0 items-center justify-between gap-2 sm:justify-start">
        <p className="text-xs tabular-nums text-muted-foreground">
          <span className="font-medium text-foreground">{formatNumber(total)}</span> data
        </p>

        <p className="text-xs tabular-nums text-muted-foreground sm:hidden">
          Hal. {formatNumber(current)} / {formatNumber(last)}
        </p>
      </div>

      <PaginationRoot
        aria-label="Paginasi"
        className="mx-0 w-full justify-center sm:w-auto sm:justify-end"
      >
        <PaginationContent className="w-full justify-between gap-1 sm:w-auto sm:justify-end">
          <PaginationItem className="shrink-0">
            <PaginationPrevious
              href="#"
              text="Sebelumnya"
              aria-label="Halaman sebelumnya"
              aria-disabled={isFirst}
              tabIndex={isFirst ? -1 : undefined}
              className={isFirst ? "pointer-events-none opacity-50" : undefined}
              onClick={handlePageChange(current - 1)}
            />
          </PaginationItem>

          {items.map((item, position) => {
            if (typeof item === "number") {
              return (
                <PaginationItem key={`page-${item}`} className="hidden shrink-0 sm:block">
                  <PaginationLink
                    href="#"
                    isActive={item === current}
                    className="tabular-nums"
                    aria-label={`Halaman ${formatNumber(item)}`}
                    onClick={handlePageChange(item)}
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
                className="hidden shrink-0 sm:block"
              >
                <PaginationEllipsis />
              </PaginationItem>
            );
          })}

          <PaginationItem className="shrink-0">
            <PaginationNext
              href="#"
              text="Berikutnya"
              aria-label="Halaman berikutnya"
              aria-disabled={isLast}
              tabIndex={isLast ? -1 : undefined}
              className={isLast ? "pointer-events-none opacity-50" : undefined}
              onClick={handlePageChange(current + 1)}
            />
          </PaginationItem>
        </PaginationContent>
      </PaginationRoot>
    </div>
  );
}

export { Pagination };
