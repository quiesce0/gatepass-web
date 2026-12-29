import { Archive04Icon, FilterRemoveIcon, RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTableFilters } from "@/hooks/use-table-filters";
import type { Permit } from "@/features/permits/types";
import { toErrorMessage } from "@/lib/utils/api";
import { useApprovalMutations } from "../hooks/use-approval-mutations";
import { approvalsQuery } from "../queries";
import type { ApprovalAction, ApprovalSearch } from "../types";
import { ApprovalCard } from "./approval-card";

const routeApi = getRouteApi("/_authenticated/permits/approvals");

export const ApprovalsPage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const { decide } = useApprovalMutations();

  const { onSearch, resetFilters, hasFilter, inputKey } = useTableFilters<ApprovalSearch>({
    search,
    updateSearch: (updater, replace) => navigate({ search: updater, replace }),
    filterKeys: ["q"],
    searchKey: "q",
  });

  const {
    data: approvals,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    ...approvalsQuery(search),
    placeholderData: keepPreviousData,
  });

  const openDetail = (permit: Permit) =>
    navigate({
      to: "/permits/$permitId",
      params: { permitId: permit.id },
    });

  const submit = (permit: Permit, action: ApprovalAction) => {
    const decision = approvals?.decisions[permit.id];

    if (!decision) return;

    decide.mutate({
      permitId: permit.id,
      action,
      stepNo: decision.step_no,
    });
  };

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="min-w-0">
        <h1 className="text-lg font-semibold tracking-tight">Persetujuan</h1>
        <p className="text-sm text-muted-foreground">
          Izin yang menunggu keputusan. Pilih izin untuk meninjau detail.
        </p>
      </div>

      <div className="relative w-full min-w-0 overflow-hidden rounded-lg border border-border/60 bg-card/90 shadow-xs dark:bg-card/75">
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden bg-primary/10 transition-opacity duration-200 ease-out",
            isFetching ? "opacity-100 delay-150" : "opacity-0 delay-0",
          )}
        >
          <div
            className={cn(
              "h-full w-1/3 rounded-full bg-primary motion-reduce:w-full motion-reduce:opacity-60",
              isFetching && "animate-[loading-bar_1.2s_ease-in-out_infinite]",
              "motion-reduce:animate-none",
            )}
          />
        </div>

        <div className="flex min-w-0 items-center gap-2 border-b border-border/60 bg-background/10 p-3">
          <Input
            key={inputKey}
            type="search"
            defaultValue={search.q}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Cari nomor izin, NIK, atau nama"
            aria-label="Cari persetujuan"
            className="min-w-0 flex-1 sm:max-w-xs"
          />

          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            {hasFilter && (
              <Button
                variant="outline"
                size="icon"
                onClick={resetFilters}
                aria-label="Reset filter"
              >
                <HugeiconsIcon icon={FilterRemoveIcon} strokeWidth={2} />
              </Button>
            )}

            <Button
              variant="outline"
              size="icon"
              onClick={() => refetch()}
              disabled={isFetching}
              aria-label="Refresh daftar persetujuan"
            >
              <HugeiconsIcon
                icon={RefreshIcon}
                strokeWidth={2}
                className={isFetching ? "animate-spin" : ""}
              />
            </Button>
          </div>
        </div>

        {error && (
          <div className="border-b border-border/60 p-3">
            <Alert variant="destructive">
              <AlertDescription>{toErrorMessage(error)}</AlertDescription>
            </Alert>
          </div>
        )}

        {isLoading ? (
          <div className="grid min-h-48 place-content-center text-sm text-muted-foreground">
            Memuat persetujuan...
          </div>
        ) : approvals?.data.length ? (
          <div
            className={cn(
              "-mr-px -mb-px grid min-w-0 grid-cols-1 transition-opacity lg:grid-cols-2 2xl:grid-cols-3",
              isFetching && "opacity-70",
            )}
          >
            {approvals.data.map((permit) => (
              <ApprovalCard
                key={permit.id}
                permit={permit}
                stepNo={approvals.decisions[permit.id]?.step_no}
                isPending={decide.isPending}
                onOpen={openDetail}
                onSubmit={submit}
              />
            ))}
          </div>
        ) : (
          !error && (
            <div className="flex flex-col min-h-48 items-center justify-center gap-2 text-center text-sm text-muted-foreground">
              <HugeiconsIcon icon={Archive04Icon} strokeWidth={1.5} size={24} />
              <span>Tidak ada data</span>
            </div>
          )
        )}
      </div>
    </div>
  );
};
