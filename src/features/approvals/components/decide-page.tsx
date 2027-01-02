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
import { ApprovalFlow } from "@/features/permits/components/approval-flow";
import { FormSection } from "@/features/permits/components/form-fields";
import {
  AttachmentsGrid,
  CategoryLabel,
  DetailItem,
  DetailList,
  ItemsTable,
  PERMIT_COLUMN,
  PERMIT_GRID,
  PERMIT_PAGE,
  PERMIT_PUBLIC_PADDING,
} from "@/features/permits/components/permit-layout";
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
      <div className="mx-auto flex min-h-60 w-full max-w-7xl items-center justify-center gap-2.5 px-4 text-sm text-muted-foreground sm:px-6 lg:px-8">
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
  const approvals = permit.approvals ?? [];
  const isPending = decideMutation.isPending;
  const permitTypeLabel = PERMIT_TYPE_LABELS[permit.permit_type];
  const stageLabel = STAGE_LABELS[permit.stage];

  return (
    <main className={cn(PERMIT_PAGE, PERMIT_PUBLIC_PADDING)}>
      <header className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-mono text-xl font-semibold tracking-tight tabular-nums">
            {permit.permit_no}
          </h1>
          <Badge variant="secondary">{stageLabel}</Badge>
          <PermitStatusBadge
            status={
              permit.can_decide
                ? "PENDING"
                : permit.step_status === "APPROVED" ||
                  permit.step_status === "REJECTED" ||
                  permit.step_status === "CANCELLED"
                  ? permit.step_status
                  : permit.permit_status
            }
          />
        </div>

        <p className="text-xs text-muted-foreground sm:text-sm">
          {permit.approver_name
            ? `Halo ${permit.approver_name}, mohon tinjau pengajuan ${permitTypeLabel} berikut.`
            : `Mohon tinjau pengajuan ${permitTypeLabel} berikut.`}
        </p>
      </header>

      <div className={PERMIT_GRID}>
        <div className={PERMIT_COLUMN}>
          <FormSection
            step={1}
            title="Informasi Pengajuan"
            description="Detail pemohon, waktu keluar, dan keperluan."
          >
            <DetailList>
              <DetailItem label="Pemohon">{permit.requester_name ?? "-"}</DetailItem>
              <DetailItem label="Departemen">{permit.department ?? "-"}</DetailItem>
              <DetailItem label="Waktu Keluar">
                {permit.planned_out_at
                  ? `${formatPermitDateTime(permit.planned_out_at)} WIB`
                  : "-"}
              </DetailItem>
              <DetailItem label="Waktu Kembali">
                {permit.planned_return_at
                  ? `${formatPermitDateTime(permit.planned_return_at)} WIB`
                  : "Tidak kembali"}
              </DetailItem>
              {permit.category && (
                <DetailItem label="Kategori Barang">
                  <CategoryLabel name={permit.category} color={permit.category_color} />
                </DetailItem>
              )}
              <DetailItem label="Keperluan" className={cn(!permit.category && "sm:col-span-2")}>
                {permit.purpose}
              </DetailItem>
            </DetailList>
          </FormSection>

          <FormSection
            step={2}
            title="Daftar Barang"
            description={`${items.length} item barang yang diajukan.`}
          >
            <ItemsTable
              items={items.map((item, index) => ({
                key: `${item.name}-${index}`,
                name: item.name,
                qty: item.qty,
              }))}
            />
            <AttachmentsGrid attachments={permit.attachments ?? []} />
          </FormSection>
        </div>

        <aside className={PERMIT_COLUMN}>
          <FormSection
            step={3}
            title="Persetujuan"
            description="Alur dan penyetuju."
          >
            <ApprovalFlow steps={approvals} />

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
          </FormSection>
        </aside>
      </div>
    </main>
  );
};
