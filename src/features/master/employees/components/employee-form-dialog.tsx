import { useQuery } from "@tanstack/react-query";
import { LoaderCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useForm } from "@tanstack/react-form";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toErrorMessage } from "@/lib/utils/api";
import { cn } from "cn";
import { OptionSelect } from "@/components/shared/option-select";
import { LEVEL_LABELS } from "../constants";
import { useEmployeeMutations } from "../hooks/use-employee-mutations";
import { employeeOptionsQuery } from "../queries";
import { employeeFormSchema } from "../schemas";
import type { ApproverCandidate, EmployeeFormDialogProps, EmployeeLevel } from "../types";
import { eligibleApprovers, LEVEL_RANK } from "../utils";
import { ApproverPicker } from "./approver-picker";

const FORM_ID = "employee-form";

const INVALID_CLASS =
  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20";

export const EmployeeFormDialog = ({ open, onOpenChange, employee }: EmployeeFormDialogProps) => {
  const { create, update } = useEmployeeMutations();
  const { data: options } = useQuery(employeeOptionsQuery());

  const [serverError, setServerError] = useState<string | null>(null);

  const isPending = create.isPending || update.isPending;

  const departments = (options?.departments ?? []).filter(
    (department) => department.is_active || department.id === employee?.department?.id,
  );

  const departmentNames = Object.fromEntries(
    (options?.departments ?? []).map((department) => [department.id, department.name]),
  );

  const candidateById = new Map<string, ApproverCandidate>();

  for (const approver of options?.approvers ?? []) {
    candidateById.set(approver.id, { ...approver, is_active: true });
  }

  for (const approver of employee?.approvers ?? []) {
    if (!candidateById.has(approver.id)) candidateById.set(approver.id, approver);
  }

  const candidates = [...candidateById.values()];

  const handleOpenChange = (next: boolean) => {
    if (!next && isPending) return;

    onOpenChange(next);
  };

  const form = useForm({
    defaultValues: {
      national_id: employee?.national_id ?? "",
      full_name: employee?.full_name ?? "",
      department_id: employee?.department?.id ?? "",
      level: (employee?.level ?? "STAFF") as EmployeeLevel,
      approver_ids: employee?.approvers.map((approver) => approver.id) ?? ([] as string[]),
      is_active: employee?.is_active ?? true,
    },
    listeners: {
      onChange: () => {
        setServerError(null);
      },
    },
    validators: {
      onSubmit: employeeFormSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      setServerError(null);

      try {
        const parsed = v.parse(employeeFormSchema, value);

        if (employee) {
          if (formApi.state.isDefaultValue) {
            onOpenChange(false);

            return;
          }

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
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="min-w-lg">
        <DialogHeader>
          <DialogTitle>{employee ? `Ubah ${employee.full_name}` : "Tambah karyawan"}</DialogTitle>

          <DialogDescription>
            {employee
              ? "Perbarui data karyawan dan atasannya."
              : "Lengkapi data berikut untuk menambahkan karyawan baru."}
          </DialogDescription>
        </DialogHeader>

        <form
          id={FORM_ID}
          className="flex flex-col gap-4"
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
                      placeholder="6 digit terakhir"
                      autoComplete="off"
                      disabled={isPending}
                      aria-invalid={isInvalid}
                      className={cn(isInvalid && INVALID_CLASS)}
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
                      disabled={isPending}
                      aria-invalid={isInvalid}
                      className={cn(isInvalid && INVALID_CLASS)}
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
                        const next = value as EmployeeLevel;

                        field.handleChange(next);

                        // Atasan harus berlevel lebih tinggi; buang yang tidak lagi memenuhi.
                        form.setFieldValue(
                          "approver_ids",
                          form.getFieldValue("approver_ids").filter((id) => {
                            const candidate = candidateById.get(id);

                            return candidate
                              ? LEVEL_RANK[candidate.level] > LEVEL_RANK[next]
                              : false;
                          }),
                        );
                      }}
                    />
                  </div>
                )}
              </form.Field>
            </div>

            <form.Subscribe selector={(state) => state.values.level}>
              {(level) =>
                level === "MANAGER" ? (
                  <p className="text-xs text-muted-foreground">
                    Manager tidak memiliki atasan; tahap persetujuan atasan dilewati.
                  </p>
                ) : (
                  <form.Field name="approver_ids">
                    {(field) => {
                      const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

                      return (
                        <div className="flex flex-col gap-1.5">
                          <ApproverPicker
                            value={field.state.value}
                            onChange={field.handleChange}
                            candidates={eligibleApprovers(candidates, level)}
                            departmentNames={departmentNames}
                            disabled={isPending}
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
                )
              }
            </form.Subscribe>

            {employee && (
              <form.Field name="is_active">
                {(field) => (
                  <CheckboxField
                    id={field.name}
                    label="Status aktif"
                    description="Jika dinonaktifkan, akun tidak muncul di pilihan pengajuan izin."
                    checked={field.state.value}
                    disabled={isPending}
                    onCheckedChange={field.handleChange}
                  />
                )}
              </form.Field>
            )}
          </fieldset>
        </form>

        <DialogFooter>
          <DialogClose disabled={isPending} render={<Button variant="outline">Batal</Button>} />

          <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
            {([canSubmit, isSubmitting]) => (
              <Button
                type="submit"
                form={FORM_ID}
                disabled={!canSubmit || isSubmitting || isPending}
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
