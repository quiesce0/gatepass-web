import { useForm, useSelector } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useState } from "react";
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
import { toDate } from "@/lib/utils/date";
import { usePermitMutations } from "../hooks/use-permit-mutations";
import { approvalFlowQuery } from "../queries";
import { goodsPermitFormSchema, type GoodsPermitFormInput } from "../schemas";
import type { GoodsPermitFormProps } from "../types";
import { getFieldError, newItemRow, todayString, toGoodsPermitFormData } from "../utils";
import {
  DateField,
  FieldShell,
  FormSection,
  TextareaField,
  TextField,
  TimeField,
} from "./form-fields";
import { GoodsItemRows } from "./goods-item-rows";
import { CategoryPicker, OwnershipPicker, RequesterField } from "./permit-pickers";
import { PermitSummary } from "./permit-summary";
import { PhotoUploader } from "./photo-uploader";

const scrollToFirstError = () => {
  requestAnimationFrame(() => {
    document
      .querySelector('form [aria-invalid="true"], form [role="alert"]')
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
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

  const requesterId = useSelector(form.store, (state) => state.values.requester_id);

  const { data: approvalSteps, isError: isApprovalFlowError } = useQuery(
    approvalFlowQuery(requesterId),
  );

  const departmentStep = approvalSteps?.find((step) => step.stage === "DEPARTMENT");

  const hasNoSupervisor =
    isApprovalFlowError ||
    Boolean(
      departmentStep &&
      departmentStep.status === "PENDING" &&
      departmentStep.approvers.length === 0,
    );

  const isOtherFieldsDisabled = isPending || hasNoSupervisor;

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
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <div className="flex min-w-0 flex-col gap-4">
          <fieldset disabled={isPending} className="contents">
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
          </fieldset>

          <fieldset disabled={isOtherFieldsDisabled} className="contents">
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

              <form.Field name="has_return">
                {(field) => (
                  <CheckboxField
                    id={field.name}
                    label="Barang akan dikembalikan"
                    description="Isi perkiraan tanggal dan waktu barang kembali."
                    checked={field.state.value}
                    disabled={isOtherFieldsDisabled}
                    onCheckedChange={field.handleChange}
                  />
                )}
              </form.Field>
            </FormSection>

            <form.Subscribe selector={(state) => state.values.category_id}>
              {(categoryId) => {
                const requiresVehicle =
                  options.categories.find((item) => item.id === categoryId)?.requires_vehicle ??
                  false;

                const offset = Number(requiresVehicle);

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
                                placeholder="Joshua Rosfield"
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
                      description="Lampirkan foto barang sebagai dokumentasi."
                    >
                      <form.Field name="photos">
                        {(field) => (
                          <div className="space-y-2">
                            <PhotoUploader
                              files={field.state.value}
                              onChange={field.handleChange}
                              disabled={isOtherFieldsDisabled}
                            />

                            {field.state.meta.errors.length > 0 && (
                              <p className="text-sm text-destructive">
                                {field.state.meta.errors.join(", ")}
                              </p>
                            )}
                          </div>
                        )}
                      </form.Field>
                    </FormSection>
                  </>
                );
              }}
            </form.Subscribe>
          </fieldset>
        </div>

        <aside className="flex min-w-0 flex-col self-start rounded-xl border bg-card/90 dark:bg-card/75 xl:sticky xl:top-16 xl:max-h-[calc(100dvh-5rem)] xl:w-full">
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
                  <Button type="submit" disabled={isSubmitting || hasNoSupervisor}>
                    {isSubmitting && <Spinner />}
                    {isSubmitting ? "Mengirim..." : "Ajukan izin"}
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
            <DialogClose render={<Button variant="outline" />}>Lanjut mengisi</DialogClose>

            <Button variant="destructive" onClick={() => router.history.back()}>
              Ya, batalkan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
