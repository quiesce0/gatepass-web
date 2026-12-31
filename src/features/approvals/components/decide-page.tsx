import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { HTTPError } from "ky";
import { useState } from "react";
import { ErrorShell } from "@/components/feedback/shell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { FormSection } from "@/features/permits/components/form-fields";
import { PermitStatusBadge } from "@/features/permits/components/permit-status-badge";
import { formatPermitDateTime } from "@/features/permits/utils";
import { toErrorMessage } from "@/lib/utils/api";
import { DECIDE_MESSAGES, PERMIT_TYPE_LABELS, STAGE_LABELS } from "../constants";
import { useEmailDecision } from "../hooks/use-email-decision";
import { approvalService } from "../services";
import type { ApprovalAction } from "../types";

const routeApi = getRouteApi("/decide/$token");

export const DecidePage = () => {
  const { token } = routeApi.useParams();
  const queryClient = useQueryClient();
  const [pendingAction, setPendingAction] = useState<ApprovalAction | null>(null);

  const {
    data: permit,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["approvals", "decide", token],
    queryFn: () => approvalService.emailDetail(token),
    retry: false,
  });

  const decideMutation = useEmailDecision(token, () => {
    setPendingAction(null);
    void queryClient.invalidateQueries({ queryKey: ["approvals", "decide", token] });
  });

  const handleDecision = (action: ApprovalAction) => {
    setPendingAction(action);
    decideMutation.mutate(action);
  };

  if (isLoading) {
    return (
      <div className="mx-auto flex min-h-60 w-full max-w-5xl items-center justify-center gap-2.5 px-4 text-sm text-muted-foreground sm:px-6 lg:px-8">
        <Spinner />
        <span>{DECIDE_MESSAGES.loading}</span>
      </div>
    );
  }

  if (isError || !permit) {
    const isNotFound = error instanceof HTTPError && error.response.status === 404;

    return (
      <ErrorShell
        tone="destructive"
        code={isNotFound ? "404" : "Error"}
        title={DECIDE_MESSAGES.invalidLinkTitle}
        description={isNotFound ? DECIDE_MESSAGES.invalidLinkDescription : toErrorMessage(error)}
        actions={null}
      />
    );
  }

  const items = permit.items ?? [];
  const isPending = decideMutation.isPending;
  const permitTypeLabel = PERMIT_TYPE_LABELS[permit.permit_type];
  const stageLabel = STAGE_LABELS[permit.stage];

  return (
    <main className="mx-auto flex w-full min-w-0 max-w-5xl flex-col gap-4 px-4 pt-4 pb-6 sm:gap-5 sm:px-6 sm:pt-6 sm:pb-8 lg:px-8 lg:pt-8 xl:pt-10">
      <header className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-mono text-xl font-semibold tracking-tight tabular-nums">
            {permit.permit_no}
          </h1>
          <Badge variant="secondary">{stageLabel}</Badge>
          {permit.can_decide ? (
            <Badge variant="outline" className="w-fit shrink-0">
              Menunggu keputusan
            </Badge>
          ) : (
            <PermitStatusBadge
              status={
                permit.step_status === "APPROVED" ||
                permit.step_status === "REJECTED" ||
                permit.step_status === "CANCELLED"
                  ? permit.step_status
                  : permit.permit_status
              }
            />
          )}
        </div>

        <p className="text-xs text-muted-foreground sm:text-sm">
          {permit.approver_name
            ? `Halo ${permit.approver_name}, mohon tinjau pengajuan ${permitTypeLabel} berikut.`
            : `Mohon tinjau pengajuan ${permitTypeLabel} berikut.`}
        </p>
      </header>

      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <FormSection
            step={1}
            title="Informasi Pengajuan"
            description="Detail pemohon, waktu keluar, dan keperluan."
          >
            <dl className="grid min-w-0 grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-0.5">
                <dt className="text-xs text-muted-foreground">Pemohon</dt>
                <dd className="text-sm font-medium wrap-break-word">
                  {permit.requester_name ?? "-"}
                </dd>
              </div>

              <div className="flex min-w-0 flex-col gap-0.5">
                <dt className="text-xs text-muted-foreground">Departemen</dt>
                <dd className="text-sm font-medium wrap-break-word">{permit.department ?? "-"}</dd>
              </div>

              <div className="flex min-w-0 flex-col gap-0.5">
                <dt className="text-xs text-muted-foreground">Waktu Keluar</dt>
                <dd className="text-sm font-medium tabular-nums">
                  {permit.planned_out_at
                    ? `${formatPermitDateTime(permit.planned_out_at)} WIB`
                    : "-"}
                </dd>
              </div>

              <div className="flex min-w-0 flex-col gap-0.5">
                <dt className="text-xs text-muted-foreground">Waktu Kembali</dt>
                <dd className="text-sm font-medium tabular-nums">
                  {permit.planned_return_at
                    ? `${formatPermitDateTime(permit.planned_return_at)} WIB`
                    : "Tidak kembali"}
                </dd>
              </div>

              {permit.category && (
                <div className="flex min-w-0 flex-col gap-0.5">
                  <dt className="text-xs text-muted-foreground">Kategori Barang</dt>
                  <dd className="text-sm font-medium wrap-break-word">{permit.category}</dd>
                </div>
              )}

              <div
                className={cn("flex min-w-0 flex-col gap-0.5", !permit.category && "sm:col-span-2")}
              >
                <dt className="text-xs text-muted-foreground">Keperluan</dt>
                <dd className="text-sm font-medium leading-relaxed whitespace-pre-wrap wrap-break-word">
                  {permit.purpose}
                </dd>
              </div>
            </dl>
          </FormSection>

          {items.length > 0 && (
            <FormSection
              step={2}
              title="Daftar Barang"
              description={`${items.length} item barang yang diajukan.`}
            >
              <div className="overflow-hidden rounded-lg border bg-background/20">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-80 text-left text-xs">
                    <thead className="border-b bg-muted/40 text-muted-foreground">
                      <tr>
                        <th className="w-11 px-3.5 py-2.5 font-medium">No</th>
                        <th className="px-3.5 py-2.5 font-medium">Nama Barang</th>
                        <th className="w-28 px-3.5 py-2.5 text-right font-medium">Jumlah</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-border/60">
                      {items.map((item, index) => (
                        <tr
                          key={`${item.name}-${index}`}
                          className="transition-colors hover:bg-muted/30"
                        >
                          <td className="px-3.5 py-2.5 tabular-nums text-muted-foreground">
                            {index + 1}
                          </td>
                          <td className="px-3.5 py-2.5 font-medium">{item.name}</td>
                          <td className="px-3.5 py-2.5 text-right tabular-nums">{item.qty}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </FormSection>
          )}
        </div>

        <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-4">
          <FormSection
            step={items.length > 0 ? 3 : 2}
            title="Keputusan"
            description={
              permit.can_decide
                ? "Pastikan rincian pengajuan sudah sesuai."
                : "Keputusan untuk tahap ini sudah tercatat."
            }
          >
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1 rounded-lg border bg-muted/30 p-3.5">
                <p className="text-xs font-medium text-muted-foreground">Pengajuan</p>
                <p className="text-sm font-semibold">{permit.permit_no}</p>
                <p className="text-xs text-muted-foreground">
                  {permitTypeLabel} · {stageLabel}
                </p>
              </div>

              {permit.can_decide && (
                <>
                  {decideMutation.isError && (
                    <Alert variant="destructive">
                      <AlertDescription>{toErrorMessage(decideMutation.error)}</AlertDescription>
                    </Alert>
                  )}

                  <div className="flex flex-col gap-2 border-t pt-3">
                    <Button
                      className="w-full"
                      disabled={isPending}
                      onClick={() => handleDecision("approve")}
                    >
                      {pendingAction === "approve" ? (
                        <>
                          <Spinner />
                          Memproses...
                        </>
                      ) : (
                        "Setujui"
                      )}
                    </Button>

                    <Button
                      variant="destructive"
                      className="w-full"
                      disabled={isPending}
                      onClick={() => handleDecision("reject")}
                    >
                      {pendingAction === "reject" ? (
                        <>
                          <Spinner />
                          Memproses...
                        </>
                      ) : (
                        "Tolak"
                      )}
                    </Button>
                  </div>
                </>
              )}
            </div>
          </FormSection>
        </aside>
      </div>
    </main>
  );
};
