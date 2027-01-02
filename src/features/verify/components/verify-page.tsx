import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { HTTPError } from "ky";
import { ErrorShell } from "@/components/feedback/shell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { LOG_LABELS } from "@/features/gate/constants";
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
import { verifyQuery } from "../queries";
import { VerifyActions } from "./verify-actions";

const routeApi = getRouteApi("/verify/$token");

export const VerifyPage = () => {
  const { token } = routeApi.useParams();
  const { data, isLoading, isError, error } = useQuery(verifyQuery(token));
  const permit = data?.data;

  if (isLoading) {
    return (
      <div className="mx-auto flex min-h-60 w-full max-w-7xl items-center justify-center gap-2.5 px-4 text-sm text-muted-foreground sm:px-6 lg:px-8">
        <Spinner />
        <span>Memuat surat izin...</span>
      </div>
    );
  }

  if (isError || !permit) {
    const isNotFound = error instanceof HTTPError && error.response.status === 404;

    return (
      <ErrorShell
        tone="destructive"
        code={isNotFound ? "404" : "Error"}
        title="Surat izin tidak dapat dimuat"
        description={isNotFound ? "Surat izin tidak ditemukan." : toErrorMessage(error)}
        actions={null}
      />
    );
  }

  const isOffSchedule =
    permit.status === "APPROVED" &&
    !permit.logs.some((log) => log.direction === "OUT") &&
    new Date(permit.planned_out_at.replace(" ", "T")).toDateString() !== new Date().toDateString();

  const details = [
    { label: "Pemohon", value: permit.requester_name ?? "-" },
    { label: "Departemen", value: permit.department_name ?? "-" },
    {
      label: "Waktu Keluar",
      value: permit.planned_out_at ? `${formatPermitDateTime(permit.planned_out_at)} WIB` : "-",
    },
    {
      label: "Waktu Kembali",
      value: permit.planned_return_at
        ? `${formatPermitDateTime(permit.planned_return_at)} WIB`
        : "Tidak kembali",
    },
    {
      label: "Kategori Barang",
      value: permit.category_name && (
        <CategoryLabel name={permit.category_name} color={permit.category_color} />
      ),
    },
    { label: "Keperluan", value: permit.purpose },
    { label: "No. Pol", value: permit.vehicle_plate_no },
    { label: "Driver", value: permit.vehicle_driver },
  ];

  return (
    <main className={cn(PERMIT_PAGE, PERMIT_PUBLIC_PADDING)}>
      <header className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-mono text-xl font-semibold tracking-tight tabular-nums">
            {permit.permit_no}
          </h1>
          <PermitStatusBadge status={permit.status} />
        </div>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Cocokkan rincian surat izin dan barang sebelum mencatat keluar atau kembali.
        </p>
      </header>

      {isOffSchedule && (
        <Alert variant="destructive">
          <AlertDescription>Bukan jadwal keluar hari ini.</AlertDescription>
        </Alert>
      )}

      <div className={PERMIT_GRID}>
        <div className={PERMIT_COLUMN}>
          <FormSection
            step={1}
            title="Informasi Pengajuan"
            description="Detail pemohon, waktu keluar, dan keperluan."
          >
            <DetailList>
              {details
                .filter((detail) => detail.value)
                .map((detail) => (
                  <DetailItem key={detail.label} label={detail.label}>
                    {detail.value}
                  </DetailItem>
                ))}
            </DetailList>
          </FormSection>

          <FormSection
            step={2}
            title="Daftar Barang"
            description={`${permit.items.length} item barang. Cocokkan nama dan jumlahnya.`}
          >
            <ItemsTable
              items={permit.items.map((item) => ({
                key: item.id,
                name: item.item_name,
                qty: item.qty,
              }))}
            />
            <AttachmentsGrid attachments={permit.attachments ?? []} />
          </FormSection>
        </div>

        <aside className={PERMIT_COLUMN}>
          <FormSection step={3} title="Persetujuan" description="Alur dan penyetuju.">
            <p className="text-xs text-muted-foreground">
              Diajukan oleh {permit.created_by_name ?? "-"} ·{" "}
              {formatPermitDateTime(permit.created_at)}
            </p>
            <ApprovalFlow steps={permit.approvals} />
          </FormSection>

          <FormSection step={4} title="Pos Security" description="Catatan keluar dan kembali.">
            {permit.logs.length === 0 ? (
              <p className="text-sm text-muted-foreground">Belum ada catatan.</p>
            ) : (
              permit.logs.map((log) => (
                <div key={log.direction} className="flex justify-between gap-4 text-sm">
                  <span className="font-medium">{LOG_LABELS[log.direction]}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {formatPermitDateTime(log.logged_at)}
                  </span>
                </div>
              ))
            )}
            {permit.can_verify && <VerifyActions token={token} />}
          </FormSection>
        </aside>
      </div>
    </main>
  );
};
