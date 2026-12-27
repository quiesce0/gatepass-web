import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { Fragment, useState } from "react";
import * as v from "valibot";
import { CheckboxField } from "@/components/shared/checkbox-field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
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
import { Spinner } from "@/components/ui/spinner";
import { toErrorMessage } from "@/lib/utils/api";
import { LEVEL_LABELS } from "../constants";
import { useEmployeeMutations } from "../hooks/use-employee-mutations";
import { employeeOptionsQuery } from "../queries";
import { employeeFormSchema } from "../schemas";
import type {
  ApproverCandidate,
  EmployeeFormDialogProps,
  EmployeeLevel,
} from "../types";
import { eligibleApprovers, LEVEL_RANK } from "../utils";

const FORM_ID = "employee-form";

const INVALID_CLASS =
  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20";

const toApproverLabel = (candidate: ApproverCandidate) =>
  `${candidate.employee_number} - ${candidate.full_name}`;

export const EmployeeFormDialog = ({
  open,
  onOpenChange,
  employee,
  currentUserId,
}: EmployeeFormDialogProps) => {
  const { create, update } = useEmployeeMutations();
  const { data: options } = useQuery(employeeOptionsQuery());

  const departmentAnchor = useComboboxAnchor();
  const levelAnchor = useComboboxAnchor();
  const approverAnchor = useComboboxAnchor();

  const [serverError, setServerError] = useState<string | null>(null);

  const isPending = create.isPending || update.isPending;
  const isCurrentEmployee = employee?.id === currentUserId;

  const departments = (options?.departments ?? []).filter(
    (department) =>
      department.is_active || department.id === employee?.department?.id,
  );

  const departmentOptions = departments.map((department) => ({
    id: department.id,
    label: department.name,
  }));

  const levelOptions = Object.entries(LEVEL_LABELS).map(([value, label]) => ({
    value: value as EmployeeLevel,
    label: label as string,
  }));

  const candidateById = new Map<string, ApproverCandidate>();

  for (const approver of options?.approvers ?? []) {
    candidateById.set(approver.id, {
      ...approver,
      is_active: true,
    });
  }

  for (const approver of employee?.approvers ?? []) {
    if (!candidateById.has(approver.id)) {
      candidateById.set(approver.id, approver);
    }
  }

  const candidates = [...candidateById.values()];

  const handleOpenChange = (next: boolean) => {
    if (!next && isPending) return;

    onOpenChange(next);
  };

  const form = useForm({
    defaultValues: {
      employee_number: employee?.employee_number ?? "",
      full_name: employee?.full_name ?? "",
      department_id: employee?.department?.id ?? "",
      level: (employee?.level ?? "STAFF") as EmployeeLevel,
      self_approve: employee?.self_approve ?? false,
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

          await update.mutateAsync({
            id: employee.id,
            input: parsed,
          });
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
      <DialogContent className="w-full max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {employee ? `Ubah ${employee.full_name}` : "Tambah karyawan"}
          </DialogTitle>

          <DialogDescription>
            {employee
              ? "Perbarui data karyawan dan atasannya."
              : "Lengkapi data berikut untuk menambahkan karyawan baru."}
          </DialogDescription>
        </DialogHeader>

        <form
          id={FORM_ID}
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            form.handleSubmit();
          }}
        >
          <fieldset disabled={isPending} className="contents">
            {serverError && (
              <Alert variant="destructive" aria-live="polite">
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            <form.Field name="employee_number">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={field.name}>NIK</Label>

                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => {
                        field.handleChange(
                          event.target.value.replace(/\D/g, ""),
                        );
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
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={field.name}>Nama lengkap</Label>

                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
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
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;

                  const selectedDepartment = departmentOptions.find(
                    (department) => department.id === field.state.value,
                  );

                  const hasDepartments = departmentOptions.length > 0;

                  return (
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor={field.name}>Departemen</Label>

                      <Combobox
                        items={departmentOptions.map(
                          (department) => department.label,
                        )}
                        value={selectedDepartment?.label ?? null}
                        onValueChange={(value) => {
                          const department = departmentOptions.find(
                            (item) => item.label === value,
                          );

                          field.handleChange(department?.id ?? "");
                          field.handleBlur();
                        }}
                      >
                        <ComboboxInput
                          ref={departmentAnchor}
                          id={field.name}
                          placeholder={
                            hasDepartments
                              ? "Cari departemen..."
                              : "Tidak ada departemen tersedia"
                          }
                          aria-invalid={isInvalid}
                          disabled={!hasDepartments || isPending}
                          className={cn("w-full", isInvalid && INVALID_CLASS)}
                        />

                        {hasDepartments && (
                          <ComboboxContent anchor={departmentAnchor}>
                            <ComboboxEmpty>
                              Departemen tidak ditemukan.
                            </ComboboxEmpty>

                            <ComboboxList>
                              {(item) => (
                                <ComboboxItem key={item} value={item}>
                                  {item}
                                </ComboboxItem>
                              )}
                            </ComboboxList>
                          </ComboboxContent>
                        )}
                      </Combobox>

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
                {(field) => {
                  const selectedLevel = levelOptions.find(
                    (level) => level.value === field.state.value,
                  );

                  return (
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor={field.name}>Level</Label>

                      <Combobox
                        items={levelOptions.map((level) => level.label)}
                        value={selectedLevel?.label ?? null}
                        onValueChange={(value) => {
                          const level = levelOptions.find(
                            (item) => item.label === value,
                          );

                          if (!level) return;

                          field.handleChange(level.value);

                          if (level.value !== "SUPERVISOR") {
                            form.setFieldValue("self_approve", false);
                          }

                          form.setFieldValue(
                            "approver_ids",
                            form
                              .getFieldValue("approver_ids")
                              .filter((id) => {
                                const candidate = candidateById.get(id);

                                return candidate
                                  ? LEVEL_RANK[candidate.level] >
                                  LEVEL_RANK[level.value]
                                  : false;
                              }),
                          );
                        }}
                      >
                        <ComboboxInput
                          ref={levelAnchor}
                          id={field.name}
                          placeholder="Pilih level"
                          disabled={isPending}
                          className="w-full"
                        />

                        <ComboboxContent anchor={levelAnchor}>
                          <ComboboxEmpty>
                            Level tidak ditemukan.
                          </ComboboxEmpty>

                          <ComboboxList>
                            {(item) => (
                              <ComboboxItem key={item} value={item}>
                                {item}
                              </ComboboxItem>
                            )}
                          </ComboboxList>
                        </ComboboxContent>
                      </Combobox>
                    </div>
                  );
                }}
              </form.Field>
            </div>

            <form.Subscribe
              selector={(state) => ({
                level: state.values.level,
                selfApprove: state.values.self_approve,
                hasApprovers: state.values.approver_ids.length > 0,
              })}
            >
              {({ level, selfApprove, hasApprovers }) =>
                level === "MANAGER" ? (
                  <p className="text-xs text-muted-foreground">
                    Manager tidak memiliki atasan; tahap persetujuan atasan
                    dilewati.
                  </p>
                ) : (
                  <>
                    <form.Field name="approver_ids">
                      {(field) => {
                        const isInvalid =
                          field.state.meta.isTouched &&
                          !field.state.meta.isValid;

                        const approverOptions = eligibleApprovers(
                          candidates,
                          level,
                        ).map((candidate) => ({
                          id: candidate.id,
                          label: toApproverLabel(candidate),
                        }));

                        const selectedLabels = field.state.value
                          .map(
                            (id) =>
                              approverOptions.find(
                                (option) => option.id === id,
                              )?.label,
                          )
                          .filter(
                            (label): label is string => label !== undefined,
                          );

                        const hasAvailableApprovers =
                          approverOptions.length > 0;

                        const isApproverDisabled =
                          !hasAvailableApprovers || isPending || selfApprove;

                        return (
                          <div className="flex flex-col gap-1.5">
                            <Label htmlFor={field.name}>Atasan</Label>

                            <Combobox
                              multiple
                              autoHighlight
                              items={approverOptions.map(
                                (option) => option.label,
                              )}
                              value={selectedLabels}
                              onValueChange={(values: string[]) => {
                                const ids = values
                                  .map(
                                    (value) =>
                                      approverOptions.find(
                                        (option) => option.label === value,
                                      )?.id,
                                  )
                                  .filter(
                                    (id): id is string => id !== undefined,
                                  );

                                field.handleChange(ids);
                                field.handleBlur();
                              }}
                            >
                              <ComboboxChips
                                ref={approverAnchor}
                                className={cn(
                                  "w-full",
                                  isInvalid && INVALID_CLASS,
                                )}
                              >
                                <ComboboxValue>
                                  {(values: string[]) => (
                                    <Fragment>
                                      {values.map((value) => {
                                        const separatorIndex =
                                          value.indexOf(" - ");

                                        return (
                                          <ComboboxChip key={value}>
                                            <span className="tabular-nums">
                                              {value.slice(0, separatorIndex)}
                                            </span>

                                            <span className="text-muted-foreground">
                                              -
                                            </span>

                                            <span>
                                              {value.slice(
                                                separatorIndex + 3,
                                              )}
                                            </span>
                                          </ComboboxChip>
                                        );
                                      })}

                                      <ComboboxChipsInput
                                        id={field.name}
                                        placeholder={
                                          values.length > 0
                                            ? undefined
                                            : selfApprove
                                              ? "Dinonaktifkan karena setujui izin sendiri aktif"
                                              : hasAvailableApprovers
                                                ? "Cari NIK atau nama atasan..."
                                                : "Tidak ada atasan tersedia"
                                        }
                                        aria-invalid={isInvalid}
                                        disabled={isApproverDisabled}
                                      />

                                      <ComboboxTrigger
                                        disabled={isApproverDisabled}
                                        className="ml-auto size-6 shrink-0 text-muted-foreground/70"
                                      />
                                    </Fragment>
                                  )}
                                </ComboboxValue>
                              </ComboboxChips>

                              {hasAvailableApprovers && !selfApprove && (
                                <ComboboxContent anchor={approverAnchor}>
                                  <ComboboxEmpty>
                                    Atasan tidak ditemukan.
                                  </ComboboxEmpty>

                                  <ComboboxList>
                                    {(item) => {
                                      const separatorIndex =
                                        item.indexOf(" - ");

                                      return (
                                        <ComboboxItem
                                          key={item}
                                          value={item}
                                        >
                                          {separatorIndex === -1 ? (
                                            item
                                          ) : (
                                            <>
                                              <span className="truncate">
                                                {item.slice(
                                                  separatorIndex + 3,
                                                )}
                                              </span>

                                              <span className="ml-auto shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                                                {item.slice(0, separatorIndex)}
                                              </span>
                                            </>
                                          )}
                                        </ComboboxItem>
                                      );
                                    }}
                                  </ComboboxList>
                                </ComboboxContent>
                              )}
                            </Combobox>

                            {!hasAvailableApprovers && !selfApprove && (
                              <p className="text-xs text-muted-foreground">
                                Belum ada atasan dengan level lebih tinggi
                                yang tersedia.
                              </p>
                            )}

                            {isInvalid && (
                              <p className="text-xs text-destructive">
                                {field.state.meta.errors[0]?.message}
                              </p>
                            )}
                          </div>
                        );
                      }}
                    </form.Field>

                    {level === "SUPERVISOR" && (
                      <form.Field name="self_approve">
                        {(field) => {
                          const isInvalid =
                            field.state.meta.isTouched &&
                            !field.state.meta.isValid;

                          return (
                            <div className="flex flex-col gap-1.5">
                              <CheckboxField
                                id={field.name}
                                label="Setujui izin sendiri"
                                description={
                                  hasApprovers
                                    ? "Kosongkan atasan terlebih dahulu untuk memakai opsi ini."
                                    : "Tahap atasan otomatis disetujui saat karyawan ini mengajukan izin."
                                }
                                checked={field.state.value}
                                disabled={
                                  isPending ||
                                  (hasApprovers && !field.state.value)
                                }
                                onCheckedChange={field.handleChange}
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
                    )}
                  </>
                )
              }
            </form.Subscribe>

            {employee && (
              <form.Field name="is_active">
                {(field) => (
                  <CheckboxField
                    id={field.name}
                    label="Status aktif"
                    description={
                      isCurrentEmployee
                        ? "Status akun sendiri tidak dapat dinonaktifkan."
                        : "Jika dinonaktifkan, akun tidak muncul di pilihan pengajuan izin."
                    }
                    checked={field.state.value}
                    disabled={isPending || isCurrentEmployee}
                    onCheckedChange={field.handleChange}
                  />
                )}
              </form.Field>
            )}
          </fieldset>
        </form>

        <DialogFooter>
          <DialogClose
            disabled={isPending}
            render={<Button variant="outline">Batal</Button>}
          />

          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
          >
            {([canSubmit, isSubmitting]) => (
              <Button
                type="submit"
                form={FORM_ID}
                disabled={!canSubmit || isSubmitting || isPending}
              >
                {(isSubmitting || isPending) && <Spinner />}
                {isSubmitting || isPending ? "Menyimpan..." : "Simpan"}
              </Button>
            )}
          </form.Subscribe>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
