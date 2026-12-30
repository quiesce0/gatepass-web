import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { LOG_LABELS } from "@/features/gate/constants";
import { ApprovalFlow } from "@/features/permits/components/approval-flow";
import { FormSection } from "@/features/permits/components/form-fields";
import { PermitStatusBadge } from "@/features/permits/components/permit-status-badge";
import { formatPermitDateTime } from "@/features/permits/utils";
import { verifyQuery } from "../queries";
import { VerifyActions, VerifyPhotos } from "./verify-actions";

const routeApi = getRouteApi("/verify/$token");

export const VerifyPage = () => {
  const { token } = routeApi.useParams();
  const { data, isLoading, isError } = useQuery(verifyQuery(token));
  const permit = data?.data;

  if (isLoading) return <p className="p-8 text-center text-sm">Memuat...</p>;

  if (isError || !permit) {
    return (
      <div className="mx-auto max-w-md p-4">
        <Alert variant="destructive">
          <AlertDescription>Surat izin tidak ditemukan atau gagal dimuat.</AlertDescription>
        </Alert>
      </div>
    );
  }

  const isOffSchedule =
    permit.status === "APPROVED" &&
    !permit.logs.some((log) => log.direction === "OUT") &&
    new Date(permit.planned_out_at.replace(" ", "T")).toDateString() !== new Date().toDateString();

  const details = [
    ["Pemohon", permit.requester_name],
    ["Departemen", permit.department_name],
    ["Kategori", permit.category_name],
    ["Keperluan", permit.purpose],
    ["Waktu keluar", formatPermitDateTime(permit.planned_out_at)],
    ["Waktu kembali", permit.planned_return_at && formatPermitDateTime(permit.planned_return_at)],
    ["No. Pol", permit.vehicle_plate_no],
    ["Driver", permit.vehicle_driver],
  ];

  return (
    <main className="mx-auto flex w-full max-w-5xl min-w-0 flex-col gap-4 p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight">Verifikasi Surat Izin</h1>
          <p className="font-mono text-sm text-muted-foreground">{permit.permit_no}</p>
        </div>
        <PermitStatusBadge status={permit.status} />
      </div>

      {isOffSchedule && (
        <Alert variant="destructive">
          <AlertDescription>Bukan jadwal keluar hari ini.</AlertDescription>
        </Alert>
      )}

      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <FormSection step={1} title="Detail izin" description="Pemohon, keperluan, dan jadwal.">
            <dl className="grid gap-4 sm:grid-cols-2">
              {details
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="text-sm font-medium wrap-break-word">{value}</dd>
                  </div>
                ))}
            </dl>
          </FormSection>

          <FormSection step={2} title="Barang" description="Cocokkan nama dan jumlahnya.">
            {permit.items.length > 0 ? (
              <ul className="divide-y rounded-lg border text-sm">
                {permit.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-4 px-3 py-2">
                    <span className="min-w-0 wrap-break-word">{item.item_name}</span>
                    <span className="shrink-0 font-medium">{item.qty}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Tidak ada rincian barang.</p>
            )}
            {permit.can_verify && <VerifyPhotos token={token} />}
          </FormSection>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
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
        </div>
      </div>
    </main>
  );
};
