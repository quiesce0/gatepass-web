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
import { useDepartmentMutations } from "../hooks/use-department-mutations";
import { departmentFormSchema } from "../schemas";
import type { DepartmentFormDialogProps } from "../types";

const FORM_ID = "department-form";

export const DepartmentFormDialog = ({
  open,
  onOpenChange,
  department,
}: DepartmentFormDialogProps) => {
  const { create, update } = useDepartmentMutations();

  const [serverError, setServerError] = useState<string | null>(null);

  const isPending = create.isPending || update.isPending;

  const handleOpenChange = (next: boolean) => {
    if (!next && isPending) return;

    onOpenChange(next);
  };

  const form = useForm({
    defaultValues: {
      name: department?.name ?? "",
      is_active: department?.is_active ?? true,
    },
    listeners: {
      onChange: () => {
        setServerError(null);
      },
    },
    validators: {
      onSubmit: departmentFormSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      setServerError(null);

      try {
        const parsed = v.parse(departmentFormSchema, value);

        if (department) {
          if (formApi.state.isDefaultValue) {
            onOpenChange(false);

            return;
          }

          await update.mutateAsync({ id: department.id, input: parsed });
        } else {
          await create.mutateAsync({ name: parsed.name });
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
          <DialogTitle>{department ? `Ubah ${department.name}` : "Tambah departemen"}</DialogTitle>

          <DialogDescription>
            {department ? "Perbarui nama dan status departemen." : "Masukkan nama departemen baru."}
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

            <form.Field name="name">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={field.name}>Nama departemen</Label>

                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="Contoh: Production"
                      autoComplete="off"
                      disabled={isPending}
                      aria-invalid={isInvalid}
                      className={cn(
                        isInvalid &&
                          "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20",
                      )}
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

            {department && (
              <form.Field name="is_active">
                {(field) => (
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id={field.name}
                      name={field.name}
                      checked={field.state.value}
                      disabled={isPending}
                      onBlur={field.handleBlur}
                      onCheckedChange={(checked) => field.handleChange(checked === true)}
                    />

                    <Label
                      htmlFor={field.name}
                      className="cursor-pointer text-xs font-normal text-muted-foreground transition-colors hover:text-foreground"
                    >
                      Departemen aktif
                    </Label>
                  </div>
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
