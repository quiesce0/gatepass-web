import {
  ArrowRight01Icon,
  Cancel01Icon,
  FilterRemoveIcon,
  RefreshIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTableFilters } from "@/hooks/use-table-filters";
import type { Permit } from "@/features/permits/types";
import { formatPermitDateTime } from "@/features/permits/utils";
import { toErrorMessage } from "@/lib/utils/api";
import { useApprovalMutations } from "../hooks/use-approval-mutations";
import { approvalsQuery } from "../queries";
import type { ApprovalAction, ApprovalSearch } from "../types";

const routeApi = getRouteApi("/_authenticated/permits/approvals");

export const ApprovalsPage = () => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const { decide } = useApprovalMutations();

  const { onSearch, resetFilters, hasFilter, inputKey } =
    useTableFilters<ApprovalSearch>({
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
            {approvals.data.map((permit) => {
              const decision = approvals.decisions[permit.id];
              const category = permit.goods?.category;
              const isManagerialStep = decision?.step_no === 1;

              return (
                <article
                  key={permit.id}
                  role="link"
                  tabIndex={0}
                  onClick={() => openDetail(permit)}
                  onKeyDown={(e) => {
                    if (e.target !== e.currentTarget) return;

                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openDetail(permit);
                    }
                  }}
                  className="group grid min-w-0 cursor-pointer grid-rows-[auto_1fr_auto] gap-3.5 border-r border-b border-border/60 p-4 outline-none transition-colors duration-300 ease-out hover:bg-foreground/5 has-[[data-slot=card-actions]:hover]:bg-transparent motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                >
                  <div className="flex min-w-0 items-start justify-between gap-3">
                    <div className="grid min-w-0 gap-0.5">
                      <span className="truncate font-mono text-sm font-semibold tracking-tight tabular-nums">
                        {permit.permit_no}
                      </span>
                      <span className="text-tiny text-muted-foreground">
                        Diajukan {formatPermitDateTime(permit.created_at)}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Badge variant={isManagerialStep ? "secondary" : "outline"}>
                        {isManagerialStep ? "Atasan" : "Personalia"}
                      </Badge>
                      <HugeiconsIcon
                        icon={ArrowRight01Icon}
                        size={17}
                        strokeWidth={1.8}
                        className="text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-foreground"
                      />
                    </div>
                  </div>

                  <div className="grid min-w-0 grid-cols-2 content-start gap-3">
                    <div className="grid min-w-0 content-start gap-0.5">
                      <span className="text-tiny text-muted-foreground">
                        Pemohon
                      </span>
                      <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
                        <span className="min-w-0 truncate text-xsm font-medium">
                          {permit.requester?.full_name ?? "-"}
                        </span>
                        <span className="shrink-0 font-mono text-tiny tabular-nums text-muted-foreground">
                          {permit.requester?.employee_number ?? "-"}
                        </span>
                      </div>
                    </div>

                    <div className="grid min-w-0 content-start gap-0.5">
                      <span className="text-tiny text-muted-foreground">
                        Departemen
                      </span>
                      <span className="line-clamp-2 text-xsm font-medium">
                        {permit.department?.name ?? "-"}
                      </span>
                    </div>

                    <div className="grid min-w-0 content-start gap-0.5">
                      <span className="text-tiny text-muted-foreground">
                        Kategori
                      </span>
                      {category ? (
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span
                            className="size-2 shrink-0 rounded-full border border-black/10"
                            style={{ backgroundColor: category.color }}
                            aria-hidden
                          />
                          <span className="truncate text-xsm font-medium">
                            {category.name}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xsm text-muted-foreground">
                          -
                        </span>
                      )}
                    </div>

                    <div className="grid min-w-0 content-start gap-0.5">
                      <span className="text-tiny text-muted-foreground">
                        Waktu keluar
                      </span>
                      <span className="text-xsm font-medium tabular-nums">
                        {formatPermitDateTime(permit.planned_out_at)}
                      </span>
                    </div>

                    <div className="col-span-2 grid min-w-0 content-start gap-0.5">
                      <span className="text-tiny text-muted-foreground">
                        Keperluan
                      </span>
                      <p className="line-clamp-2 text-sm leading-relaxed">
                        {permit.purpose}
                      </p>
                    </div>
                  </div>

                  <div
                    data-slot="card-actions"
                    className="grid cursor-default grid-cols-2 gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button
                      variant="destructive"
                      className="w-full"
                      disabled={decide.isPending || !decision}
                      onClick={() => submit(permit, "reject")}
                    >
                      <HugeiconsIcon
                        icon={Cancel01Icon}
                        size={15}
                        strokeWidth={2}
                      />
                      Tolak
                    </Button>

                    <Button
                      className="w-full"
                      disabled={decide.isPending || !decision}
                      onClick={() => submit(permit, "approve")}
                    >
                      <HugeiconsIcon
                        icon={Tick02Icon}
                        size={15}
                        strokeWidth={2}
                      />
                      Setujui
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          !error && (
            <div className="grid min-h-48 place-content-center gap-1.5 text-center">
              <p className="text-sm font-medium">Tidak ada persetujuan</p>
              <p className="text-xs text-muted-foreground">
                Belum ada izin yang memerlukan keputusan.
              </p>
            </div>
          )
        )}
      </div>
    </div>
  );
};
