import { PackageIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState, type ReactNode } from "react";
import { formatDate } from "@/lib/utils/date";
import { OWNERSHIP_LABELS } from "../constants";
import type { PermitSummaryProps } from "../types";
import { isRowFilled } from "../utils";

const CARD_CLASS = "rounded-lg border bg-background/20";

const SummaryGroup = ({
  title,
  meta,
  children,
}: {
  title: string;
  meta?: string;
  children: ReactNode;
}) => (
  <section className="flex flex-col gap-1.5">
    <div className="flex min-h-5 items-center justify-between gap-2">
      <h3 className="text-tiny font-medium tracking-wide text-muted-foreground uppercase">
        {title}
      </h3>

      {meta && <span className="rounded-full bg-muted px-2 text-tiny leading-5">{meta}</span>}
    </div>

    {children}
  </section>
);

const ScheduleValue = ({ label, date, time }: { label: string; date?: string; time?: string }) => (
  <div className="min-w-0 px-2.5">
    <dt className="text-tiny leading-4 text-muted-foreground">{label}</dt>

    {date === undefined ? (
      <dd className="text-xsm leading-5 text-muted-foreground">-</dd>
    ) : (
      <dd className="text-xsm leading-5 font-medium tabular-nums">
        {date ? formatDate(date, "d MMM yyyy") : "-"}, {time || "--:--"}
      </dd>
    )}
  </div>
);

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-start justify-between gap-3 py-1.5 text-xsm leading-5">
    <dt className="shrink-0 text-muted-foreground">{label}</dt>
    <dd className="min-w-0 text-right wrap-break-word">{value || "-"}</dd>
  </div>
);

const SummaryPhoto = ({ file, alt }: { file: File; alt: string }) => {
  const [src, setSrc] = useState<string>();

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      className="aspect-square w-full rounded-md border object-cover select-none"
    />
  );
};

export const PermitSummary = ({ values, options }: PermitSummaryProps) => {
  const requester = options.requesters.find((item) => item.id === values.requester_id);
  const category = options.categories.find((item) => item.id === values.category_id);
  const items = values.items.filter(isRowFilled);

  return (
    <div className="flex flex-col gap-3">
      <div className={`${CARD_CLASS} flex items-center justify-between gap-2 px-2.5 py-2`}>
        <div className="min-w-0">
          <p className="text-tiny leading-4 text-muted-foreground">Pemohon</p>
          <p className="text-xsm leading-5 font-semibold wrap-break-word">
            {requester?.full_name ?? "-"}
          </p>
        </div>

        {category && (
          <span
            className="max-w-[60%] rounded-full border px-2 py-0.5 text-center text-tiny font-medium"
            style={{
              color: `color-mix(in oklab, ${category.color} 70%, var(--foreground))`,
              borderColor: `color-mix(in oklab, ${category.color} 40%, transparent)`,
              backgroundColor: `color-mix(in oklab, ${category.color} 15%, transparent)`,
            }}
          >
            {category.name}
          </span>
        )}
      </div>

      <SummaryGroup title="Jadwal">
        <dl className={`${CARD_CLASS} grid grid-cols-2 divide-x py-2`}>
          <ScheduleValue label="Keluar" date={values.out_date} time={values.out_time} />

          <ScheduleValue
            label="Kembali"
            date={values.has_return ? values.return_date : undefined}
            time={values.return_time}
          />
        </dl>
      </SummaryGroup>

      <SummaryGroup title="Daftar barang" meta={`${items.length} jenis`}>
        {items.length > 0 ? (
          <ul className={`${CARD_CLASS} divide-y px-2.5 text-xsm leading-5`}>
            {items.map((row) => (
              <li key={row.key} className="flex items-start justify-between gap-3 py-1.5">
                <span className="min-w-0 wrap-break-word">{row.item_name || "Tanpa nama"}</span>

                <span className="max-w-1/2 text-right font-medium wrap-break-word tabular-nums">
                  {row.qty || "-"}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-1 rounded-lg border border-dashed py-2.5 text-muted-foreground border-muted-foreground/50">
            <HugeiconsIcon icon={PackageIcon} strokeWidth={1.5} size={18} />
            <p className="text-tiny">Belum ada barang ditambahkan</p>
          </div>
        )}
      </SummaryGroup>

      <SummaryGroup title="Informasi tambahan">
        <div className={`${CARD_CLASS} px-2.5`}>
          <dl className="divide-y">
            {category?.requires_vehicle && (
              <>
                <InfoRow label="No. polisi" value={values.vehicle_plate_no} />
                <InfoRow label="Pengemudi" value={values.vehicle_driver} />
              </>
            )}

            <InfoRow label="Keperluan" value={values.purpose.trim()} />
            <InfoRow label="Status barang" value={OWNERSHIP_LABELS[values.ownership_status]} />

            {values.ownership_status === "BORROWED" && (
              <InfoRow label="Catatan peminjaman" value={values.borrow_note.trim()} />
            )}

            <InfoRow label="Foto lampiran" value={`${values.photos.length} foto`} />
          </dl>

          {values.photos.length > 0 && (
            <div className="grid grid-cols-5 gap-1.5 pb-2">
              {values.photos.map((file, index) => (
                <SummaryPhoto
                  key={`${file.name}-${file.lastModified}-${index}`}
                  file={file}
                  alt={`Foto barang ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </SummaryGroup>
    </div>
  );
};
