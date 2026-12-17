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
import { Switch } from "@/components/ui/switch";
import { toErrorMessage } from "@/lib/utils/api";
import { ROLE_LABELS } from "../constants";
import { useUserMutations } from "../hooks/use-user-mutations";
import { userOptionsQuery } from "../queries";
import { buildUserFormSchema, createUserSchema } from "../schemas";
import type { RoleCode, User } from "../types";
import { TemporaryPassword } from "./temporary-password";

type UserFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
};

type SwitchFieldProps = {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

const INVALID_CLASS =
  "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20";

const SwitchField = ({ id, label, description, checked, onCheckedChange }: SwitchFieldProps) => (
  <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
    <div className="flex min-w-0 flex-col gap-1">
      <Label htmlFor={id} className="cursor-pointer">
        {label}
      </Label>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>

    <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
  </div>
);

export const UserFormDialog = ({ open, onOpenChange, user }: UserFormDialogProps) => {
  const { create, update } = useUserMutations();
  const { data: options } = useQuery(userOptionsQuery());

  const [serverError, setServerError] = useState<string | null>(null);

  const isPending = create.isPending || update.isPending;
  const temporaryPassword = create.data?.temporary_password ?? null;
  const isCreated = temporaryPassword !== null;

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
    validators: {
      onSubmit: buildUserFormSchema(user === null),
    },
    onSubmit: async ({ value }) => {
      setServerError(null);

      try {
        if (user) {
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
    <Dialog open={open} onOpenChange={onOpenChange}>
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

            {!user && (
              <form.Field name="employee_id">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                  const employees = options?.employees ?? [];
                  const employeeOptions = employees.map((employee) => ({
                    id: employee.id,
                    label: `${employee.national_id} - ${employee.full_name}`,
                  }));
                  const selectedEmployee = employeeOptions.find(
                    (employee) => employee.id === field.state.value,
                  );
                  const hasEmployees = employeeOptions.length > 0;

                  return (
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor={field.name}>Karyawan</Label>

                      <Combobox
                        items={employeeOptions.map((employee) => employee.label)}
                        value={selectedEmployee?.label ?? null}
                        onValueChange={(value) => {
                          const employee = employeeOptions.find((item) => item.label === value);

                          field.handleChange(employee?.id ?? "");
                          field.handleBlur();
                        }}
                      >
                        <ComboboxInput
                          id={field.name}
                          placeholder={
                            hasEmployees
                              ? "Cari NIK atau nama karyawan..."
                              : "Tidak ada karyawan tersedia"
                          }
                          aria-invalid={isInvalid}
                          disabled={!hasEmployees}
                          className={cn("w-full", isInvalid && INVALID_CLASS)}
                        />

                        {hasEmployees && (
                          <ComboboxContent>
                            <ComboboxEmpty>Karyawan tidak ditemukan.</ComboboxEmpty>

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
                                      onCheckedChange={(checked) =>
                                        modeField.handleChange(checked === true ? "auto" : "manual")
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
                              disabled={isAuto}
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
                          className="flex cursor-pointer items-center gap-2 rounded-lg border p-2 text-sm font-normal transition-colors hover:bg-muted/50"
                        >
                          <Checkbox
                            checked={field.state.value.includes(role)}
                            disabled={role === "employee"}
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
                  <SwitchField
                    id={field.name}
                    label="Wajib ganti password"
                    description="Pengguna diminta mengganti password saat login pertama."
                    checked={field.state.value}
                    onCheckedChange={field.handleChange}
                  />
                )}
              </form.Field>
            )}

            {user && (
              <form.Field name="is_active">
                {(field) => (
                  <SwitchField
                    id={field.name}
                    label="Akun aktif"
                    description="Akun nonaktif tidak dapat masuk dan sesinya diputus."
                    checked={field.state.value}
                    onCheckedChange={field.handleChange}
                  />
                )}
              </form.Field>
            )}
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
                    type="button"
                    disabled={!canSubmit || isSubmitting || isPending}
                    onClick={() => form.handleSubmit()}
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
