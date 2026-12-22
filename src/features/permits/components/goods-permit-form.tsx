import { PackageIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useForm } from "@tanstack/react-form";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import * as v from "valibot";
import { CheckboxField } from "@/components/shared/checkbox-field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { toErrorMessage } from "@/lib/utils/api";
import { formatDate, toDate } from "@/lib/utils/date";
import { OWNERSHIP_LABELS, PHOTO_MAX_COUNT } from "../constants";
import { usePermitMutations } from "../hooks/use-permit-mutations";
import { goodsPermitFormSchema, type GoodsPermitFormInput } from "../schemas";
import type { GoodsPermitFormProps } from "../types";
import {
  getFieldError,
  isRowFilled,
  newItemRow,
  todayString,
  toGoodsPermitFormData,
} from "../utils";
import {
  CategoryPicker,
  DateField,
  FieldShell,
  FormSection,
  GoodsItemRows,
  OwnershipPicker,
  PhotoUploader,
  RequesterField,
  TextareaField,
  TextField,
  TimeField,
} from "./permit-form-fields";

const CARD_CLASS = "rounded-lg border bg-background/20";

const scrollToFirstError = () => {
  requestAnimationFrame(() => {
    document
      .querySelector('form [aria-invalid="true"], form [role="alert"]')
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
};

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

const PermitSummary = ({
  values,
  options,
}: {
  values: GoodsPermitFormInput;
  options: GoodsPermitFormProps["options"];
}) => {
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
          <div className="flex flex-col items-center gap-1 rounded-lg border border-dashed py-2.5 text-muted-foreground">
            <HugeiconsIcon icon={PackageIcon} strokeWidth={1.5} className="size-5" />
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

export const GoodsPermitForm = ({ options }: GoodsPermitFormProps) => {
  const router = useRouter();
  const navigate = useNavigate();
  const { createGoods } = usePermitMutations();

  const [serverError, setServerError] = useState<string | null>(null);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  const [defaultValues] = useState<GoodsPermitFormInput>(() => ({
    requester_id: options.requesters.some(
      (requester) => requester.id === options.default_requester_id,
    )
      ? options.default_requester_id
      : "",
    category_id: "",
    requires_vehicle: false,
    out_date: todayString(),
    out_time: "",
    has_return: false,
    return_date: "",
    return_time: "",
    purpose: "",
    ownership_status: "NONE",
    borrow_note: "",
    vehicle_plate_no: "",
    vehicle_driver: "",
    items: [newItemRow()],
    photos: [],
  }));

  const isPending = createGoods.isPending;

  const form = useForm({
    defaultValues,
    listeners: {
      onChange: () => setServerError(null),
    },
    validators: {
      onSubmit: goodsPermitFormSchema,
    },
    onSubmitInvalid: scrollToFirstError,
    onSubmit: async ({ value }) => {
      setServerError(null);

      try {
        const parsed = v.parse(goodsPermitFormSchema, value);
        const category = options.categories.find((item) => item.id === parsed.category_id);

        if (!category) return;

        const permit = await createGoods.mutateAsync(toGoodsPermitFormData(parsed, category));

        await navigate({
          to: "/permits/$permitId",
          params: { permitId: permit.id },
        });
      } catch (error) {
        setServerError(toErrorMessage(error));
      }
    },
  });

  const handleCancel = () => {
    if (form.state.isDirty) {
      setIsCancelOpen(true);
      return;
    }

    router.history.back();
  };

  return (
    <>
      <form
        className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          form.handleSubmit();
        }}
      >
        <fieldset disabled={isPending} className="contents">
          <div className="flex min-w-0 flex-col gap-4">
            <FormSection
              step={1}
              title="Data pemohon"
              description="Pilih karyawan yang mengajukan izin."
            >
              <form.Field name="requester_id">
                {(field) => (
                  <RequesterField
                    id={field.name}
                    requesters={options.requesters}
                    value={field.state.value}
                    error={getFieldError(field.state.meta)}
                    disabled={isPending}
                    onChange={(id) => {
                      field.handleChange(id);
                      field.handleBlur();
                    }}
                  />
                )}
              </form.Field>
            </FormSection>

            <FormSection
              step={2}
              title="Kategori barang"
              description="Pilih kategori sesuai jenis barang yang dibawa keluar."
            >
              <form.Field name="category_id">
                {(field) => (
                  <FieldShell
                    label="Kategori"
                    className="[&>label]:sr-only"
                    error={getFieldError(field.state.meta)}
                  >
                    <CategoryPicker
                      categories={options.categories}
                      value={field.state.value}
                      onChange={(id) => {
                        const category = options.categories.find((item) => item.id === id);

                        field.handleChange(id);
                        field.handleBlur();

                        form.setFieldValue("requires_vehicle", category?.requires_vehicle ?? false);
                      }}
                    />
                  </FieldShell>
                )}
              </form.Field>
            </FormSection>

            <FormSection
              step={3}
              title="Jadwal keluar dan kembali"
              description="Tentukan tanggal dan waktu barang keluar serta kembali."
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <form.Field name="out_date">
                  {(field) => (
                    <DateField
                      id={field.name}
                      label="Tanggal keluar"
                      value={field.state.value}
                      error={getFieldError(field.state.meta)}
                      onBlur={field.handleBlur}
                      onChange={field.handleChange}
                    />
                  )}
                </form.Field>

                <form.Field name="out_time">
                  {(field) => (
                    <TimeField
                      id={field.name}
                      label="Jam keluar (format 24 jam)"
                      value={field.state.value}
                      error={getFieldError(field.state.meta)}
                      onBlur={field.handleBlur}
                      onChange={field.handleChange}
                    />
                  )}
                </form.Field>
              </div>

              <form.Field name="has_return">
                {(field) => (
                  <CheckboxField
                    id={field.name}
                    label="Barang akan dikembalikan"
                    description="Isi perkiraan tanggal dan waktu barang kembali."
                    checked={field.state.value}
                    disabled={isPending}
                    onCheckedChange={field.handleChange}
                  />
                )}
              </form.Field>

              <form.Subscribe
                selector={(state) => [state.values.has_return, state.values.out_date] as const}
              >
                {([hasReturn, outDate]) =>
                  hasReturn && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <form.Field name="return_date">
                        {(field) => (
                          <DateField
                            id={field.name}
                            label="Tanggal kembali"
                            value={field.state.value}
                            minDate={toDate(outDate) ?? undefined}
                            error={getFieldError(field.state.meta)}
                            onBlur={field.handleBlur}
                            onChange={field.handleChange}
                          />
                        )}
                      </form.Field>

                      <form.Field name="return_time">
                        {(field) => (
                          <TimeField
                            id={field.name}
                            label="Jam kembali (format 24 jam)"
                            value={field.state.value}
                            error={getFieldError(field.state.meta)}
                            onBlur={field.handleBlur}
                            onChange={field.handleChange}
                          />
                        )}
                      </form.Field>
                    </div>
                  )
                }
              </form.Subscribe>
            </FormSection>

            <form.Subscribe selector={(state) => state.values.category_id}>
              {(categoryId) => {
                const category = options.categories.find((item) => item.id === categoryId);
                const requiresVehicle = category?.requires_vehicle ?? false;
                const offset = requiresVehicle ? 1 : 0;

                return (
                  <>
                    {requiresVehicle && (
                      <FormSection
                        step={4}
                        title="Data kendaraan"
                        description="Isi nomor polisi dan nama pengemudi."
                      >
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <form.Field name="vehicle_plate_no">
                            {(field) => (
                              <TextField
                                id={field.name}
                                label="No. polisi"
                                value={field.state.value}
                                error={getFieldError(field.state.meta)}
                                onBlur={field.handleBlur}
                                onChange={(value) => field.handleChange(value.toUpperCase())}
                                placeholder="B 1234 XYZ"
                                maxLength={20}
                                className="uppercase"
                              />
                            )}
                          </form.Field>

                          <form.Field name="vehicle_driver">
                            {(field) => (
                              <TextField
                                id={field.name}
                                label="Nama pengemudi"
                                value={field.state.value}
                                error={getFieldError(field.state.meta)}
                                onBlur={field.handleBlur}
                                onChange={field.handleChange}
                                placeholder="Nama lengkap pengemudi"
                                maxLength={100}
                              />
                            )}
                          </form.Field>
                        </div>
                      </FormSection>
                    )}

                    <FormSection
                      step={4 + offset}
                      title={requiresVehicle ? "Daftar barang (opsional)" : "Daftar barang"}
                      description="Cantumkan nama dan jumlah setiap barang."
                    >
                      <form.Field name="items">
                        {(field) => (
                          <FieldShell
                            label="Barang"
                            error={getFieldError(field.state.meta)}
                            className="[&>label]:sr-only"
                          >
                            <GoodsItemRows rows={field.state.value} onChange={field.handleChange} />
                          </FieldShell>
                        )}
                      </form.Field>
                    </FormSection>

                    <FormSection
                      step={5 + offset}
                      title="Keperluan dan kepemilikan barang"
                      description="Jelaskan tujuan dan status kepemilikan barang."
                    >
                      <form.Field name="purpose">
                        {(field) => (
                          <TextareaField
                            id={field.name}
                            label="Keperluan"
                            value={field.state.value}
                            error={getFieldError(field.state.meta)}
                            onBlur={field.handleBlur}
                            onChange={field.handleChange}
                            placeholder="Jelaskan tujuan barang dibawa keluar."
                            rows={3}
                            maxLength={500}
                          />
                        )}
                      </form.Field>

                      <form.Field name="ownership_status">
                        {(field) => (
                          <OwnershipPicker
                            value={field.state.value}
                            onChange={field.handleChange}
                          />
                        )}
                      </form.Field>

                      <form.Subscribe selector={(state) => state.values.ownership_status}>
                        {(ownership) =>
                          ownership === "BORROWED" && (
                            <form.Field name="borrow_note">
                              {(field) => (
                                <TextareaField
                                  id={field.name}
                                  label="Catatan peminjaman"
                                  value={field.state.value}
                                  error={getFieldError(field.state.meta)}
                                  hint="Sebutkan pemilik barang dan perkiraan waktu pengembalian."
                                  onBlur={field.handleBlur}
                                  onChange={field.handleChange}
                                  rows={2}
                                  maxLength={255}
                                />
                              )}
                            </form.Field>
                          )
                        }
                      </form.Subscribe>
                    </FormSection>

                    <FormSection
                      step={6 + offset}
                      title="Foto barang"
                      description={`Lampirkan foto barang sebagai dokumentasi. Maksimal ${PHOTO_MAX_COUNT} foto.`}
                    >
                      <form.Field name="photos">
                        {(field) => (
                          <PhotoUploader files={field.state.value} onChange={field.handleChange} />
                        )}
                      </form.Field>
                    </FormSection>
                  </>
                );
              }}
            </form.Subscribe>
          </div>
        </fieldset>

        <aside className="flex min-w-0 flex-col self-start rounded-xl border bg-card/75 xl:sticky xl:top-16 xl:max-h-[calc(100dvh-5rem)] xl:w-full">
          <h2 className="shrink-0 px-3 pt-3 pb-2 text-sm font-semibold">Ringkasan pengajuan</h2>

          <div className="min-h-0 overflow-y-auto px-3">
            <form.Subscribe selector={(state) => state.values}>
              {(values) => <PermitSummary values={values} options={options} />}
            </form.Subscribe>
          </div>

          <div className="flex shrink-0 flex-col gap-2 p-3">
            {serverError && (
              <Alert variant="destructive" aria-live="polite">
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            <div className="flex shrink-0 flex-col gap-2">
              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <Button type="submit" disabled={isSubmitting || isPending}>
                    {(isSubmitting || isPending) && <Spinner />}
                    {isSubmitting || isPending ? "Mengirim..." : "Ajukan izin"}
                  </Button>
                )}
              </form.Subscribe>

              <Button type="button" variant="outline" disabled={isPending} onClick={handleCancel}>
                Batal
              </Button>
            </div>
          </div>
        </aside>
      </form>

      <Dialog open={isCancelOpen} onOpenChange={setIsCancelOpen}>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Batalkan pengajuan?</DialogTitle>
            <DialogDescription>
              Semua data yang telah diisi akan hilang. Yakin ingin membatalkan?
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <DialogClose render={<Button variant="outline">Lanjut mengisi</Button>} />

            <Button variant="destructive" onClick={() => router.history.back()}>
              Ya, batalkan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
