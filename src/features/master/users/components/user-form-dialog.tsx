import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { useState } from "react";
import * as v from "valibot";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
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
import { CheckboxField } from "@/components/shared/checkbox-field";
import { toErrorMessage } from "@/lib/utils/api";
import { ROLE_LABELS } from "../constants";
import { useUserMutations } from "../hooks/use-user-mutations";
import { userOptionsQuery } from "../queries";
import { buildUserFormSchema, createUserSchema } from "../schemas";
import type { RoleCode, UserFormDialogProps } from "../types";
import { TemporaryPassword } from "./temporary-password";

const FORM_ID = "user-form";

const INVALID_CLASS =
  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20";

export const UserFormDialog = ({ open, onOpenChange, user, currentUser }: UserFormDialogProps) => {
  const { create, update } = useUserMutations();
  const { data: options } = useQuery(userOptionsQuery());

  const employeeAnchor = useComboboxAnchor();
  const [serverError, setServerError] = useState<string | null>(null);

  const isPending = create.isPending || update.isPending;
  const temporaryPassword = create.data?.temporary_password ?? null;
  const isCreated = temporaryPassword !== null;

  const isCurrentUser = user?.id === currentUser.id;

  const handleOpenChange = (next: boolean, details?: { reason?: string }) => {
    if (!next) {
      if (isPending) return;
      if (isCreated && details?.reason !== "close-press") return;
    }

    onOpenChange(next);
  };

  const form = useForm({
    defaultValues: {
      employee_id: "",
      email: user?.email ?? "",
      password_mode: "auto" as "auto" | "manual",
      password: "",
      roles: user?.roles.map((role) => role.code) ?? ["employee"],
      is_active: user?.is_active ?? true,
      must_change_password: true,
    },
    listeners: {
      onChange: () => {
        setServerError(null);
      },
    },
    validators: {
      onSubmit: buildUserFormSchema(user === null),
    },
    onSubmit: async ({ value, formApi }) => {
      setServerError(null);

      try {
        if (user) {
          if (formApi.state.isDefaultValue) {
            onOpenChange(false);

            return;
          }

          await update.mutateAsync({
            id: user.id,
            input: { email: value.email, roles: value.roles, is_active: value.is_active },
          });
          onOpenChange(false);

          return;
        }

        const created = await create.mutateAsync(
          v.parse(createUserSchema, {
            employee_id: value.employee_id,
            email: value.email,
            password: value.password_mode === "manual" ? value.password : null,
            roles: value.roles,
            must_change_password: value.must_change_password,
          }),
        );

        if (created.temporary_password === null) {
          onOpenChange(false);
        }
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
            {isCreated
              ? "Akun berhasil dibuat"
              : user
                ? `Ubah akun ${user.full_name}`
                : "Tambah akun"}
          </DialogTitle>

          <DialogDescription>
            {isCreated
              ? "Gunakan password sementara berikut untuk masuk pertama kali."
              : user
                ? "Perbarui informasi dan pengaturan akun pengguna."
                : "Lengkapi informasi berikut untuk membuat akun pengguna baru."}
          </DialogDescription>
        </DialogHeader>

        {isCreated ? (
          <TemporaryPassword password={temporaryPassword} />
        ) : (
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

              {!user && (
                <form.Field name="employee_id">
                  {(field) => {
                    const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                    const employees = options?.employees ?? [];
                    const employeeOptions = employees.map((employee) => ({
                      id: employee.id,
                      label: `${employee.employee_number} - ${employee.full_name}`,
                    }));
                    const selectedEmployee = employeeOptions.find(
                      (employee) => employee.id === field.state.value,
                    );
                    const hasEmployees = employeeOptions.length > 0;

                    return (
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor={field.name}>Karyawan</Label>

                        <Combobox
                          autoHighlight
                          items={employeeOptions.map((employee) => employee.label)}
                          value={selectedEmployee?.label ?? null}
                          onValueChange={(value) => {
                            const employee = employeeOptions.find((item) => item.label === value);

                            field.handleChange(employee?.id ?? "");
                            field.handleBlur();
                          }}
                        >
                          <ComboboxInput
                            ref={employeeAnchor}
                            id={field.name}
                            placeholder={
                              hasEmployees
                                ? "Cari NIK atau nama karyawan..."
                                : "Tidak ada karyawan tersedia"
                            }
                            aria-invalid={isInvalid}
                            disabled={!hasEmployees || isPending}
                            className={cn("w-full", isInvalid && INVALID_CLASS)}
                          />

                          {hasEmployees && (
                            <ComboboxContent anchor={employeeAnchor}>
                              <ComboboxEmpty>Karyawan tidak ditemukan.</ComboboxEmpty>

                              <ComboboxList>
                                {(item) => {
                                  const separatorIndex = item.indexOf(" - ");

                                  return (
                                    <ComboboxItem key={item} value={item}>
                                      {separatorIndex === -1 ? (
                                        item
                                      ) : (
                                        <>
                                          <span className="truncate">
                                            {item.slice(separatorIndex + 3)}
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

                        {!hasEmployees && (
                          <p className="text-xs text-muted-foreground">
                            Belum ada karyawan yang tersedia untuk dibuatkan akun.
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
              )}

              <form.Field name="email">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

                  return (
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor={field.name}>Email (opsional)</Label>

                      <Input
                        id={field.name}
                        name={field.name}
                        type="email"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        placeholder="nama@email.com"
                        autoComplete="email"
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

              {!user && (
                <form.Subscribe selector={(state) => state.values.password_mode}>
                  {(mode) => {
                    const isAuto = mode === "auto";

                    return (
                      <form.Field name="password">
                        {(field) => {
                          const isInvalid =
                            !isAuto && field.state.meta.isTouched && !field.state.meta.isValid;

                          return (
                            <div className="flex flex-col gap-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <Label htmlFor={field.name}>Password</Label>

                                <form.Field name="password_mode">
                                  {(modeField) => (
                                    <Label
                                      htmlFor={modeField.name}
                                      className="cursor-pointer gap-1.5 text-xs font-normal text-muted-foreground transition-colors hover:text-foreground"
                                    >
                                      <Checkbox
                                        id={modeField.name}
                                        checked={modeField.state.value === "auto"}
                                        disabled={isPending}
                                        onCheckedChange={(checked) =>
                                          modeField.handleChange(
                                            checked === true ? "auto" : "manual",
                                          )
                                        }
                                      />
                                      Buat otomatis
                                    </Label>
                                  )}
                                </form.Field>
                              </div>

                              <Input
                                id={field.name}
                                name={field.name}
                                type="password"
                                autoComplete="new-password"
                                disabled={isAuto || isPending}
                                value={isAuto ? "" : field.state.value}
                                onBlur={field.handleBlur}
                                onChange={(e) => field.handleChange(e.target.value)}
                                placeholder={
                                  isAuto ? "Dibuat otomatis oleh sistem" : "Minimal 8 karakter"
                                }
                                aria-invalid={isInvalid}
                                className={cn(isInvalid && INVALID_CLASS)}
                              />

                              <p
                                className={cn(
                                  "min-h-4 text-xs leading-4",
                                  isInvalid ? "text-destructive" : "text-muted-foreground",
                                )}
                              >
                                {isInvalid
                                  ? field.state.meta.errors[0]?.message
                                  : "Minimal 8 karakter, berisi huruf dan angka."}
                              </p>
                            </div>
                          );
                        }}
                      </form.Field>
                    );
                  }}
                </form.Subscribe>
              )}

              <form.Field name="roles">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

                  return (
                    <div className="flex flex-col gap-2">
                      <Label>Role</Label>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {(Object.keys(ROLE_LABELS) as RoleCode[]).map((role) => (
                          <Label
                            key={role}
                            className="flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-sm font-normal transition-colors hover:bg-muted/50"
                          >
                            <Checkbox
                              checked={field.state.value.includes(role)}
                              disabled={role === "employee" || isPending}
                              onCheckedChange={(checked) =>
                                field.handleChange(
                                  checked
                                    ? [...field.state.value, role]
                                    : field.state.value.filter((value) => value !== role),
                                )
                              }
                            />

                            {ROLE_LABELS[role]}
                          </Label>
                        ))}
                      </div>

                      {isInvalid && (
                        <p className="text-xs text-destructive">
                          {field.state.meta.errors[0]?.message}
                        </p>
                      )}
                    </div>
                  );
                }}
              </form.Field>

              {!user && (
                <form.Field name="must_change_password">
                  {(field) => (
                    <CheckboxField
                      id={field.name}
                      label="Wajib ganti password"
                      description="Pengguna diminta mengganti password saat login pertama."
                      checked={field.state.value}
                      disabled={isPending}
                      onCheckedChange={field.handleChange}
                    />
                  )}
                </form.Field>
              )}

              {user && (
                <form.Field name="is_active">
                  {(field) => (
                    <CheckboxField
                      id={field.name}
                      label="Status aktif"
                      description={
                        isCurrentUser
                          ? "Status akun sendiri tidak dapat diubah."
                          : "Akun nonaktif tidak dapat masuk dan sesinya diputus."
                      }
                      checked={field.state.value}
                      disabled={isPending || isCurrentUser}
                      onCheckedChange={field.handleChange}
                    />
                  )}
                </form.Field>
              )}
            </fieldset>
          </form>
        )}

        <DialogFooter>
          {isCreated ? (
            <Button onClick={() => onOpenChange(false)}>Selesai</Button>
          ) : (
            <>
              <DialogClose disabled={isPending} render={<Button variant="outline">Batal</Button>} />

              <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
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
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
