import { useQuery } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import * as v from "valibot";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROLE_LABELS } from "../constants";
import { useUserMutations } from "../hooks/use-user-mutations";
import { userOptionsQuery } from "../queries";
import { createUserSchema, updateUserSchema } from "../schemas";
import type { RoleCode, User } from "../types";
import { OptionSelect } from "./option-select";
import { TemporaryPassword } from "./temporary-password";

export const UserFormDialog = ({ user, onClose }: { user: User | null; onClose: () => void }) => {
  const { create, update } = useUserMutations();
  const { data: options } = useQuery(userOptionsQuery());

  const [employeeId, setEmployeeId] = useState("");
  const [email, setEmail] = useState(user?.email ?? "");
  const [roles, setRoles] = useState<RoleCode[]>(
    user?.roles.map((role) => role.code) ?? ["employee"],
  );
  const [isActive, setIsActive] = useState(user?.is_active ?? true);
  const [error, setError] = useState<string | null>(null);

  const isPending = create.isPending || update.isPending;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    // Pesan gagal dari server sudah ditampilkan sebagai toast oleh hook.
    if (user) {
      const result = v.safeParse(updateUserSchema, { email, roles, is_active: isActive });
      if (!result.success) return setError(result.issues[0].message);

      update.mutate({ id: user.id, input: result.output }, { onSuccess: onClose });
    } else {
      const result = v.safeParse(createUserSchema, { employee_id: employeeId, email, roles });
      if (!result.success) return setError(result.issues[0].message);

      create.mutate(result.output);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{user ? `Ubah akun ${user.full_name}` : "Tambah akun"}</DialogTitle>
        </DialogHeader>

        {create.data ? (
          <TemporaryPassword password={create.data.temporary_password} />
        ) : (
          <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
            {!user && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="employee_id">Karyawan</Label>
                <OptionSelect
                  id="employee_id"
                  label="Karyawan"
                  className="w-full"
                  placeholder="Pilih karyawan"
                  value={employeeId || null}
                  options={
                    options?.employees.map((employee) => ({
                      value: employee.id,
                      label: `${employee.national_id} - ${employee.full_name}`,
                    })) ?? []
                  }
                  onChange={setEmployeeId}
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email (opsional)</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-medium">Role</legend>
              {(Object.keys(ROLE_LABELS) as RoleCode[]).map((code) => (
                <Label key={code} className="flex items-center gap-2 font-normal">
                  <Checkbox
                    checked={roles.includes(code)}
                    disabled={code === "employee"}
                    onCheckedChange={(checked) =>
                      setRoles((current) =>
                        checked === true
                          ? [...current, code]
                          : current.filter((role) => role !== code),
                      )
                    }
                  />
                  {ROLE_LABELS[code]}
                </Label>
              ))}
            </fieldset>

            {user && (
              <Label className="flex items-center gap-2 font-normal">
                <Checkbox
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(checked === true)}
                />
                Akun aktif
              </Label>
            )}

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={onClose}>
                Batal
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Menyimpan..." : "Simpan"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
