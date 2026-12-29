import { pdf } from "@react-pdf/renderer";
import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { cn } from "cn";
import { QRCodeCanvas } from "qrcode.react";
import { useRef, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { LOG_LABELS } from "@/features/gate/constants";
import { formatPermitDateTime } from "@/features/permits/utils";
import { toast } from "@/lib/toast";
import { VERIFY_STATUS } from "../constants";
import { verifyQuery } from "../queries";
import { PermitDocument } from "./permit-document";
import { VerifyActions } from "./verify-actions";

const routeApi = getRouteApi("/verify/$token");

export const VerifyPage = () => {
  const { token } = routeApi.useParams();
  const { data, isLoading, isError } = useQuery(verifyQuery(token));
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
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

  const status = VERIFY_STATUS[permit.status];

  const download = async () => {
    if (!canvasRef.current) return;

    setIsDownloading(true);

    try {
      const qrImage = canvasRef.current.toDataURL("image/png");
      const blob = await pdf(<PermitDocument permit={permit} qrImage={qrImage} />).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${permit.permit_no.replaceAll("/", "-")}.pdf`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.add({ title: "Gagal membuat PDF.", type: "error" });
    } finally {
      setIsDownloading(false);
    }
  };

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
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 p-4">
      <div className={cn("rounded-lg border-2 p-4 text-center", status.className)}>
        <p className="text-xl font-semibold">{status.label}</p>
        <p className="font-mono text-sm">{permit.permit_no}</p>
      </div>

      <dl className="divide-y rounded-lg border text-sm">
        {details
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 p-3">
              <dt className="shrink-0 text-muted-foreground">{label}</dt>
              <dd className="min-w-0 break-words text-right">{value}</dd>
            </div>
          ))}
      </dl>

      {permit.items.length > 0 && (
        <ul className="divide-y rounded-lg border text-sm">
          {permit.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 p-3">
              <span className="min-w-0 break-words">{item.item_name}</span>
              <span className="shrink-0 font-medium">{item.qty}</span>
            </li>
          ))}
        </ul>
      )}

      {permit.logs.map((log) => (
        <p key={log.direction} className="text-center text-sm text-muted-foreground">
          {LOG_LABELS[log.direction]} {formatPermitDateTime(log.logged_at)}
        </p>
      ))}

      {permit.can_verify && <VerifyActions token={token} />}

      {permit.status === "APPROVED" && (
        <>
          <Button variant="outline" disabled={isDownloading} onClick={download}>
            {isDownloading ? "Menyiapkan..." : "Unduh surat (PDF)"}
          </Button>
          <QRCodeCanvas
            ref={canvasRef}
            value={`${window.location.origin}/verify/${token}`}
            size={384}
            className="hidden"
            style={{ display: "none" }}
          />
        </>
      )}
    </main>
  );
};
