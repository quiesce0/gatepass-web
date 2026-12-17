import { useQuery } from "@tanstack/react-query";
import { LoaderCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import * as v from "valibot";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toErrorMessage } from "@/lib/utils/api";
import { cn } from "cn";
import { OptionSelect } from "@/components/shared/option-select";
import { LEVEL_LABELS } from "../constants";
import { useEmployeeMutations } from "../hooks/use-employee-mutations";
import { employeeOptionsQuery } from "../queries";
import { employeeFormSchema } from "../schemas";
import type { Employee, EmployeeLevel } from "../types";

type EmployeeFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employee: Employee | null;
};

const inputErrorClass =
  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20";

export const EmployeeFormDialog = ({ open, onOpenChange, employee }: EmployeeFormDialogProps) => {
  const { create, update } = useEmployeeMutations();
  const { data: options } = useQuery(employeeOptionsQuery());

  const [serverError, setServerError] = useState<string | null>(null);

  const isPending = create.isPending || update.isPending;

  const departments = (options?.departments ?? []).filter(
    (department) => department.is_active || department.id === employee?.department?.id,
  );

  const form = useForm({
    defaultValues: {
      national_id: employee?.national_id ?? "",
      full_name: employee?.full_name ?? "",
      department_id: employee?.department?.id ?? "",
      level: (employee?.level ?? "STAFF") as EmployeeLevel,
      approving_department_ids:
        employee?.approving_departments.map((d) => d.id) ?? ([] as string[]),
      is_active: employee?.is_active ?? true,
    },
    validators: {
      onSubmit: employeeFormSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);

      try {
        const parsed = v.parse(employeeFormSchema, value);

        if (employee) {
          await update.mutateAsync({ id: employee.id, input: parsed });
        } else {
          await create.mutateAsync(parsed);
        }

        onOpenChange(false);
      } catch (error) {
        setServerError(toErrorMessage(error));
      }
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-lg">
        <DialogHeader>
          <DialogTitle>{employee ? `Ubah ${employee.full_name}` : "Tambah karyawan"}</DialogTitle>

          <DialogDescription>
            {employee
              ? "Perbarui data karyawan dan status atasan departemen."
              : "Lengkapi data berikut untuk menambahkan karyawan baru."}
          </DialogDescription>
        </DialogHeader>

        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
        >
          {serverError && (
            <Alert variant="destructive" aria-live="polite">
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}

          <form.Field name="national_id">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

              return (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={field.name}>NIK</Label>

                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => {
                      const numericValue = e.target.value.replace(/\D/g, "");
                      field.handleChange(numericValue);
                    }}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    placeholder="Masukkan 6 digit terakhir"
                    autoComplete="off"
                    aria-invalid={isInvalid}
                    className={cn(isInvalid && inputErrorClass)}
                  />

                  {isInvalid && (
                    <p className="text-xs text-destructive">
                      {field.state.meta.errors[0]?.message}
                    </p>
                  )}
                </div>
              );
            }}
          </form.Field>

          <form.Field name="full_name">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

              return (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={field.name}>Nama lengkap</Label>

                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="Cloud Strife"
                    autoComplete="off"
                    aria-invalid={isInvalid}
                    className={cn(isInvalid && inputErrorClass)}
                  />

                  {isInvalid && (
                    <p className="text-xs text-destructive">
                      {field.state.meta.errors[0]?.message}
                    </p>
                  )}
                </div>
              );
            }}
          </form.Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <form.Field name="department_id">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <div className="flex flex-col gap-1.5">
                    <Label>Departemen</Label>

                    <OptionSelect
                      label="Departemen"
                      className="w-full"
                      placeholder="Pilih departemen"
                      value={field.state.value || null}
                      options={departments.map((department) => ({
                        value: department.id,
                        label: department.name,
                      }))}
                      onChange={(value) => {
                        field.handleChange(value);
                        field.handleBlur();
                      }}
                    />

                    {isInvalid && (
                      <p className="text-xs text-destructive">
                        {field.state.meta.errors[0]?.message}
                      </p>
                    )}
                  </div>
                );
              }}
            </form.Field>

            <form.Field name="level">
              {(field) => (
                <div className="flex flex-col gap-1.5">
                  <Label>Level</Label>

                  <OptionSelect
                    label="Level"
                    className="w-full"
                    value={field.state.value}
                    options={Object.entries(LEVEL_LABELS).map(([value, label]) => ({
                      value,
                      label,
                    }))}
                    onChange={(value) => {
                      field.handleChange(value as EmployeeLevel);

                      if (value === "STAFF") {
                        form.setFieldValue("approving_department_ids", []);
                      }
                    }}
                  />
                </div>
              )}
            </form.Field>
          </div>

          <form.Subscribe selector={(state) => state.values.level}>
            {(level) =>
              level !== "STAFF" && (
                <form.Field name="approving_department_ids">
                  {(field) => (
                    <div className="flex flex-col gap-2">
                      <div>
                        <Label>Atasan (approver) departemen</Label>
                        <p className="text-xs text-muted-foreground">
                          Pilih departemen yang izinnya dapat disetujui karyawan ini. Kosongkan bila
                          bukan approver.
                        </p>
                      </div>

                      <div className="grid max-h-48 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                        {(options?.departments ?? []).map((department) => (
                          <Label
                            key={department.id}
                            className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm font-normal transition-colors hover:bg-muted/50"
                          >
                            <Checkbox
                              checked={field.state.value.includes(department.id)}
                              onCheckedChange={(checked) =>
                                field.handleChange(
                                  checked
                                    ? [...field.state.value, department.id]
                                    : field.state.value.filter((id) => id !== department.id),
                                )
                              }
                            />

                            <span className="truncate">{department.name}</span>
                          </Label>
                        ))}
                      </div>
                    </div>
                  )}
                </form.Field>
              )
            }
          </form.Subscribe>

          {employee && (
            <form.Field name="is_active">
              {(field) => (
                <div className="flex items-center gap-2">
                  <Checkbox
                    id={field.name}
                    name={field.name}
                    checked={field.state.value}
                    onBlur={field.handleBlur}
                    onCheckedChange={(checked) => field.handleChange(checked === true)}
                  />

                  <Label
                    htmlFor={field.name}
                    className="cursor-pointer text-xs font-normal text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Karyawan aktif
                  </Label>
                </div>
              )}
            </form.Field>
          )}
        </form>

        <DialogFooter>
          <DialogClose disabled={isPending} render={<Button variant="outline">Batal</Button>} />

          <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
            {([canSubmit, isSubmitting]) => (
              <Button
                type="button"
                disabled={!canSubmit || isSubmitting || isPending}
                onClick={() => form.handleSubmit()}
              >
                {(isSubmitting || isPending) && (
                  <HugeiconsIcon icon={LoaderCircleIcon} strokeWidth={2} className="animate-spin" />
                )}

                {isSubmitting || isPending ? "Menyimpan..." : "Simpan"}
              </Button>
            )}
          </form.Subscribe>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
