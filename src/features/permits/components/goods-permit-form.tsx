import { LoaderCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "@tanstack/react-router";
import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/lib/toast";
import { cn } from "cn";
import { OptionSelect } from "../../../components/shared/option-select";
import { OWNERSHIP_OPTIONS } from "../constants";
import { buildApprovalFlow } from "../mock";
import type {
  CategoryOption,
  GoodsPermitFormValues,
  OwnershipStatus,
  PermitEmployee,
} from "../types";
import { newItemRow, toPayload, todayString } from "../utils";
import { validateGoodsPermit } from "../validation";
import { ApprovalFlow } from "./approval-flow";
import { CategoryPicker } from "./category-picker";
import { errorText, FieldShell, FormSection, invalidClass } from "./form-parts";
import { GoodsItemRows } from "./goods-item-rows";
import { PhotoUploader } from "./photo-uploader";
import { TimeInput } from "./time-input";

type GoodsPermitFormProps = {
  me: PermitEmployee;
  employees: PermitEmployee[];
  categories: CategoryOption[];
};

const LEVEL_RANK = { STAFF: 0, SUPERVISOR: 1, MANAGER: 2 } as const;

export const GoodsPermitForm = ({ me, employees, categories }: GoodsPermitFormProps) => {
  const router = useRouter();

  // Atasan boleh mengajukan untuk bawahan di departemennya; selain itu hanya untuk diri sendiri.
  const requesterOptions = employees.filter(
    (employee) =>
      employee.id === me.id ||
      (employee.department_id === me.department_id &&
        LEVEL_RANK[employee.level] < LEVEL_RANK[me.level]),
  );
  const canPickRequester = requesterOptions.length > 1;

  const form = useForm({
    defaultValues: {
      requester_id: me.id,
      category_id: "",
      out_date: todayString(),
      out_time: "",
      has_return: false,
      return_date: "",
      return_time: "",
      purpose: "",
      ownership_status: "NONE" as OwnershipStatus,
      borrow_note: "",
      vehicle_plate_no: "",
      vehicle_driver: "",
      items: [newItemRow()],
      photos: [] as File[],
    } satisfies GoodsPermitFormValues,
    validators: {
      onSubmit: ({ value }) => {
        const errors = validateGoodsPermit(value, categories);

        return Object.keys(errors).length > 0 ? { fields: errors } : undefined;
      },
    },
    onSubmit: ({ value }) => {
      const category = categories.find((item) => item.id === value.category_id)!;

      // TAMPILAN SAJA: belum dikirim ke server.
      console.info("Payload izin barang (pratinjau)", toPayload(value, category));

      toast.add({
        title: "Pratinjau tampilan",
        description: "Form valid, tetapi izin belum dikirim karena API belum terhubung.",
        type: "success",
      });
    },
  });

  const fieldError = (errors: unknown[]) => (errors.length > 0 ? errorText(errors) : undefined);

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
      <FormSection step={1} title="Pemohon" description="Izin akan tercatat atas nama pemohon.">
        <form.Field name="requester_id">
          {(field) => {
            const requester = employees.find((employee) => employee.id === field.state.value);

            return (
              <div className="flex flex-col gap-4">
                <FieldShell
                  label="Karyawan"
                  error={fieldError(field.state.meta.errors)}
                  hint={
                    canPickRequester ? undefined : "Anda hanya dapat mengajukan untuk diri sendiri."
                  }
                >
                  <OptionSelect
                    label="Pemohon"
                    className="w-full"
                    placeholder="Pilih karyawan"
                    value={field.state.value || null}
                    disabled={!canPickRequester}
                    options={requesterOptions.map((employee) => ({
                      value: employee.id,
                      label: `${employee.full_name}${employee.id === me.id ? " (Saya)" : ""}`,
                    }))}
                    onChange={(value) => field.handleChange(value)}
                  />
                </FieldShell>

                {requester && (
                  <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FieldShell label="NIK" htmlFor="requester_nik">
                        <Input id="requester_nik" value={requester.national_id} readOnly disabled />
                      </FieldShell>

                      <FieldShell label="Departemen" htmlFor="requester_department">
                        <Input
                          id="requester_department"
                          value={requester.department_name}
                          readOnly
                          disabled
                        />
                      </FieldShell>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label>Persetujuan dikirim ke</Label>
                      <ApprovalFlow steps={buildApprovalFlow(requester, me.id)} />
                    </div>
                  </>
                )}
              </div>
            );
          }}
        </form.Field>
      </FormSection>

      <FormSection step={2} title="Kategori barang" description="Pilih satu kategori.">
        <form.Field name="category_id">
          {(field) => (
            <FieldShell label="Kategori" error={fieldError(field.state.meta.errors)}>
              <CategoryPicker
                categories={categories}
                value={field.state.value}
                onChange={(id) => field.handleChange(id)}
              />
            </FieldShell>
          )}
        </form.Field>
      </FormSection>

      <FormSection step={3} title="Waktu">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <form.Field name="out_date">
            {(field) => {
              const error = fieldError(field.state.meta.errors);

              return (
                <FieldShell label="Tanggal keluar" htmlFor={field.name} error={error}>
                  <Input
                    id={field.name}
                    type="date"
                    min={todayString()}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={Boolean(error)}
                    className={cn(error && invalidClass)}
                  />
                </FieldShell>
              );
            }}
          </form.Field>

          <form.Field name="out_time">
            {(field) => {
              const error = fieldError(field.state.meta.errors);

              return (
                <FieldShell label="Jam keluar (24 jam)" htmlFor={field.name} error={error}>
                  <TimeInput
                    id={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(value) => field.handleChange(value)}
                    invalid={Boolean(error)}
                  />
                </FieldShell>
              );
            }}
          </form.Field>
        </div>

        <form.Field name="has_return">
          {(field) => (
            <div className="flex items-center gap-2">
              <Checkbox
                id={field.name}
                checked={field.state.value}
                onCheckedChange={(checked) => field.handleChange(checked === true)}
              />

              <Label htmlFor={field.name} className="cursor-pointer text-sm font-normal">
                Barang akan dikembalikan
              </Label>
            </div>
          )}
        </form.Field>

        <form.Subscribe selector={(state) => state.values.has_return}>
          {(hasReturn) =>
            hasReturn && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <form.Field name="return_date">
                  {(field) => {
                    const error = fieldError(field.state.meta.errors);

                    return (
                      <FieldShell label="Tanggal kembali" htmlFor={field.name} error={error}>
                        <Input
                          id={field.name}
                          type="date"
                          min={todayString()}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={Boolean(error)}
                          className={cn(error && invalidClass)}
                        />
                      </FieldShell>
                    );
                  }}
                </form.Field>

                <form.Field name="return_time">
                  {(field) => {
                    const error = fieldError(field.state.meta.errors);

                    return (
                      <FieldShell label="Jam kembali (24 jam)" htmlFor={field.name} error={error}>
                        <TimeInput
                          id={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(value) => field.handleChange(value)}
                          invalid={Boolean(error)}
                        />
                      </FieldShell>
                    );
                  }}
                </form.Field>
              </div>
            )
          }
        </form.Subscribe>
      </FormSection>

      <form.Subscribe selector={(state) => state.values.category_id}>
        {(categoryId) => {
          const category = categories.find((item) => item.id === categoryId);

          return (
            <>
              {category?.requires_vehicle && (
                <FormSection
                  step={4}
                  title="Data kendaraan"
                  description="No. Pol dan driver wajib diisi untuk kategori Kendaraan."
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <form.Field name="vehicle_plate_no">
                      {(field) => {
                        const error = fieldError(field.state.meta.errors);

                        return (
                          <FieldShell label="No. Pol" htmlFor={field.name} error={error}>
                            <Input
                              id={field.name}
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(e) => field.handleChange(e.target.value.toUpperCase())}
                              placeholder="B 1234 XYZ"
                              maxLength={20}
                              autoComplete="off"
                              aria-invalid={Boolean(error)}
                              className={cn("uppercase", error && invalidClass)}
                            />
                          </FieldShell>
                        );
                      }}
                    </form.Field>

                    <form.Field name="vehicle_driver">
                      {(field) => {
                        const error = fieldError(field.state.meta.errors);

                        return (
                          <FieldShell label="Driver" htmlFor={field.name} error={error}>
                            <Input
                              id={field.name}
                              value={field.state.value}
                              onBlur={field.handleBlur}
                              onChange={(e) => field.handleChange(e.target.value)}
                              placeholder="Nama driver"
                              maxLength={100}
                              autoComplete="off"
                              aria-invalid={Boolean(error)}
                              className={cn(error && invalidClass)}
                            />
                          </FieldShell>
                        );
                      }}
                    </form.Field>
                  </div>
                </FormSection>
              )}

              <FormSection
                step={category?.requires_vehicle ? 5 : 4}
                title={category?.requires_vehicle ? "Daftar barang (opsional)" : "Daftar barang"}
                description="Isi nama dan jumlah sesuai surat jalan, mis. 2 pcs. Barang tidak boleh keluar sebagian."
              >
                <form.Field name="items">
                  {(field) => (
                    <FieldShell
                      label="Barang"
                      error={fieldError(field.state.meta.errors)}
                      className="[&>label]:sr-only"
                    >
                      <GoodsItemRows
                        rows={field.state.value}
                        onChange={(rows) => field.handleChange(rows)}
                      />
                    </FieldShell>
                  )}
                </form.Field>
              </FormSection>

              <FormSection
                step={category?.requires_vehicle ? 6 : 5}
                title="Foto barang"
                description="Maksimal 5 foto (opsional)."
              >
                <form.Field name="photos">
                  {(field) => (
                    <PhotoUploader
                      files={field.state.value}
                      onChange={(files) => field.handleChange(files)}
                    />
                  )}
                </form.Field>
              </FormSection>

              <FormSection
                step={category?.requires_vehicle ? 7 : 6}
                title="Keperluan dan status barang"
              >
                <form.Field name="purpose">
                  {(field) => {
                    const error = fieldError(field.state.meta.errors);

                    return (
                      <FieldShell label="Keperluan" htmlFor={field.name} error={error}>
                        <Textarea
                          id={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          placeholder="Jelaskan tujuan barang keluar"
                          rows={3}
                          maxLength={500}
                          aria-invalid={Boolean(error)}
                          className={cn(error && invalidClass)}
                        />
                      </FieldShell>
                    );
                  }}
                </form.Field>

                <form.Field name="ownership_status">
                  {(field) => (
                    <FieldShell label="Status barang">
                      <div
                        role="radiogroup"
                        aria-label="Status barang"
                        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                      >
                        {OWNERSHIP_OPTIONS.map((option) => {
                          const selected = field.state.value === option.value;

                          return (
                            <label
                              key={option.value}
                              className={cn(
                                "flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2 text-center text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50",
                                selected
                                  ? "border-primary bg-primary/10 font-medium"
                                  : "hover:bg-muted/50",
                              )}
                            >
                              <input
                                type="radio"
                                name="ownership_status"
                                className="sr-only"
                                checked={selected}
                                onChange={() => field.handleChange(option.value)}
                              />

                              {option.label}
                            </label>
                          );
                        })}
                      </div>
                    </FieldShell>
                  )}
                </form.Field>

                <form.Subscribe selector={(state) => state.values.ownership_status}>
                  {(ownership) =>
                    ownership === "BORROWED" && (
                      <form.Field name="borrow_note">
                        {(field) => {
                          const error = fieldError(field.state.meta.errors);

                          return (
                            <FieldShell
                              label="Catatan peminjaman"
                              htmlFor={field.name}
                              error={error}
                              hint="Contoh: dipinjam dari siapa dan untuk berapa lama."
                            >
                              <Textarea
                                id={field.name}
                                value={field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(e.target.value)}
                                rows={2}
                                aria-invalid={Boolean(error)}
                                className={cn(error && invalidClass)}
                              />
                            </FieldShell>
                          );
                        }}
                      </form.Field>
                    )
                  }
                </form.Subscribe>
              </FormSection>
            </>
          );
        }}
      </form.Subscribe>

      <div className="sticky bottom-0 -mx-1 flex items-center justify-end gap-2 border-t bg-background/95 px-1 py-3 backdrop-blur">
        <Button type="button" variant="outline" onClick={() => router.history.back()}>
          Batal
        </Button>

        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <HugeiconsIcon icon={LoaderCircleIcon} strokeWidth={2} className="animate-spin" />
              )}
              Ajukan izin
            </Button>
          )}
        </form.Subscribe>
      </div>
    </form>
  );
};
