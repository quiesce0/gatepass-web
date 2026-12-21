import { useForm } from "@tanstack/react-form";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import * as v from "valibot";
import { CheckboxField } from "@/components/shared/checkbox-field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toErrorMessage } from "@/lib/utils/api";
import { usePermitMutations } from "../hooks/use-permit-mutations";
import { goodsPermitFormSchema, type GoodsPermitFormInput } from "../schemas";
import type { GoodsPermitOptions } from "../types";
import { newItemRow, todayString, toGoodsPermitFormData } from "../utils";
import { CategoryPicker } from "./category-picker";
import { DateField, TextareaField, TextField, TimeField } from "./form-fields";
import { FieldShell, FormSection, getFieldError } from "./form-parts";
import { GoodsItemRows } from "./goods-item-rows";
import { OwnershipPicker } from "./ownership-picker";
import { PhotoUploader } from "./photo-uploader";
import { RequesterField } from "./requester-field";

export const GoodsPermitForm = ({ options }: { options: GoodsPermitOptions }) => {
  const router = useRouter();
  const navigate = useNavigate();
  const { createGoods } = usePermitMutations();

  const [serverError, setServerError] = useState<string | null>(null);

  const isPending = createGoods.isPending;

  const hasDefaultRequester = options.requesters.some(
    (requester) => requester.id === options.default_requester_id,
  );

  const defaultValues: GoodsPermitFormInput = {
    requester_id: hasDefaultRequester ? options.default_requester_id : "",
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
  };

  const form = useForm({
    defaultValues,
    listeners: {
      onChange: () => {
        setServerError(null);
      },
    },
    validators: {
      onSubmit: goodsPermitFormSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);

      try {
        const parsed = v.parse(goodsPermitFormSchema, value);
        const category = options.categories.find((item) => item.id === parsed.category_id);

        if (!category) return;

        const permit = await createGoods.mutateAsync(toGoodsPermitFormData(parsed, category));

        await navigate({ to: "/permits/$permitId", params: { permitId: permit.id } });
      } catch (error) {
        setServerError(toErrorMessage(error));
      }
    },
  });

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
    >
      <fieldset disabled={isPending} className="contents">
        {serverError && (
          <Alert variant="destructive" aria-live="polite">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <FormSection step={1} title="Pemohon" description="Izin akan tercatat atas nama pemohon.">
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

        <FormSection step={2} title="Kategori barang" description="Pilih satu kategori.">
          <form.Field name="category_id">
            {(field) => (
              <FieldShell label="Kategori" error={getFieldError(field.state.meta)}>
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

        <FormSection step={3} title="Waktu">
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
                  label="Jam keluar (24 jam)"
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
                description="Isi tanggal dan jam perkiraan barang kembali."
                checked={field.state.value}
                disabled={isPending}
                onCheckedChange={field.handleChange}
              />
            )}
          </form.Field>

          <form.Subscribe selector={(state) => state.values.has_return}>
            {(hasReturn) =>
              hasReturn && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <form.Field name="return_date">
                    {(field) => (
                      <DateField
                        id={field.name}
                        label="Tanggal kembali"
                        value={field.state.value}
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
                        label="Jam kembali (24 jam)"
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
                    description="No. Pol dan driver wajib diisi untuk kategori ini."
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <form.Field name="vehicle_plate_no">
                        {(field) => (
                          <TextField
                            id={field.name}
                            label="No. Pol"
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
                            label="Driver"
                            value={field.state.value}
                            error={getFieldError(field.state.meta)}
                            onBlur={field.handleBlur}
                            onChange={field.handleChange}
                            placeholder="Nama driver"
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
                  description="Isi nama dan jumlah sesuai surat jalan, mis. 2 pcs. Barang tidak boleh keluar sebagian."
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
                  title="Foto barang"
                  description="Maksimal 5 foto (opsional)."
                >
                  <form.Field name="photos">
                    {(field) => (
                      <PhotoUploader files={field.state.value} onChange={field.handleChange} />
                    )}
                  </form.Field>
                </FormSection>

                <FormSection step={6 + offset} title="Keperluan dan status barang">
                  <form.Field name="purpose">
                    {(field) => (
                      <TextareaField
                        id={field.name}
                        label="Keperluan"
                        value={field.state.value}
                        error={getFieldError(field.state.meta)}
                        onBlur={field.handleBlur}
                        onChange={field.handleChange}
                        placeholder="Jelaskan tujuan barang keluar"
                        rows={3}
                        maxLength={500}
                      />
                    )}
                  </form.Field>

                  <form.Field name="ownership_status">
                    {(field) => (
                      <OwnershipPicker value={field.state.value} onChange={field.handleChange} />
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
                              hint="Contoh: dipinjam dari siapa dan untuk berapa lama."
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
              </>
            );
          }}
        </form.Subscribe>
      </fieldset>

      <div className="sticky bottom-0 -mx-1 flex items-center justify-end gap-2 border-t bg-background/95 px-1 py-3 backdrop-blur">
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => router.history.back()}
        >
          Batal
        </Button>

        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <Button type="submit" disabled={isSubmitting || isPending}>
              {(isSubmitting || isPending) && <Spinner />}

              {isSubmitting || isPending ? "Mengajukan..." : "Ajukan izin"}
            </Button>
          )}
        </form.Subscribe>
      </div>
    </form>
  );
};
