import { useQuery } from "@tanstack/react-query";
import { AtIcon, Building03Icon, LoaderCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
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
import { cn } from "cn";
import { toErrorMessage } from "@/lib/utils/api";
import { ROLE_LABELS } from "../constants";
import { useUserMutations } from "../hooks/use-user-mutations";
import { userOptionsQuery } from "../queries";
import * as v from "valibot";
import { createUserSchema, userFormSchema } from "../schemas";
import type { RoleCode, User } from "../types";
import { OptionSelect } from "./option-select";
import { TemporaryPassword } from "./temporary-password";

type UserFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
};

export const UserFormDialog = ({ open, onOpenChange, user }: UserFormDialogProps) => {
  const { create, update } = useUserMutations();
  const { data: options } = useQuery(userOptionsQuery());

  const [serverError, setServerError] = useState<string | null>(null);

  const isPending = create.isPending || update.isPending;
  const isCreated = Boolean(create.data);

  const form = useForm({
    defaultValues: {
      employee_id: "",
      email: user?.email ?? "",
      roles: user?.roles.map((role) => role.code) ?? ["employee"],
      is_active: user?.is_active ?? true,
    },
    validators: {
      onSubmit: userFormSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);

      try {
        if (user) {
          await update.mutateAsync({
            id: user.id,
            input: {
              email: value.email,
              roles: value.roles,
              is_active: value.is_active,
            },
          });
        } else {
          const parsed = v.parse(createUserSchema, {
            employee_id: value.employee_id,
            email: value.email,
            roles: value.roles,
          });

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
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isCreated
              ? "Akun Berhasil Dibuat"
              : user
                ? `Ubah akun ${user.full_name}`
                : "Tambah akun"}
          </DialogTitle>

          <DialogDescription>
            {isCreated
              ? "Akun berhasil dibuat. Gunakan password sementara berikut untuk masuk pertama kali."
              : user
                ? "Perbarui informasi dan pengaturan akun pengguna."
                : "Lengkapi informasi berikut untuk membuat akun pengguna baru."}
          </DialogDescription>
        </DialogHeader>

        {isCreated ? (
          <TemporaryPassword password={create.data!.temporary_password} />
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

                  return (
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor={field.name}>Karyawan</Label>

                      <div className="relative">
                        <HugeiconsIcon
                          icon={Building03Icon}
                          size={16}
                          strokeWidth={2}
                          className={cn(
                            "pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 transition-colors",
                            isInvalid ? "text-destructive" : "text-muted-foreground",
                          )}
                        />

                        <OptionSelect
                          label="Karyawan"
                          className="w-full"
                          placeholder="Pilih karyawan"
                          value={field.state.value || null}
                          options={
                            options?.employees.map((employee) => ({
                              value: employee.id,
                              label: `${employee.national_id} - ${employee.full_name}`,
                            })) ?? []
                          }
                          onChange={(value) => {
                            field.handleChange(value);
                            field.handleBlur();
                          }}
                        />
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
            )}

            <form.Field name="email">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={field.name}>Email</Label>

                    <div className="relative">
                      <HugeiconsIcon
                        icon={AtIcon}
                        size={16}
                        strokeWidth={2}
                        className={cn(
                          "pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 transition-colors",
                          isInvalid ? "text-destructive" : "text-muted-foreground",
                        )}
                      />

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
                        className={cn(
                          "ps-9",
                          isInvalid &&
                            "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20",
                        )}
                      />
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

            <form.Field name="roles">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <div className="flex flex-col gap-2">
                    <Label>Role pengguna</Label>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {(Object.keys(ROLE_LABELS) as RoleCode[]).map((role) => (
                        <Label
                          key={role}
                          className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm font-normal transition-colors hover:bg-muted/50"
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

            {user && (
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
                      Akun aktif
                    </Label>
                  </div>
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
                    {(isSubmitting || isPending) && (
                      <HugeiconsIcon
                        icon={LoaderCircleIcon}
                        strokeWidth={2}
                        className="animate-spin"
                      />
                    )}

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
