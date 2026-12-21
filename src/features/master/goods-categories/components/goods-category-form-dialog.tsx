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
import { GOODS_CATEGORY_PRESET_COLORS } from "../constants";
import { useGoodsCategoryMutations } from "../hooks/use-goods-category-mutations";
import { goodsCategoryFormSchema } from "../schemas";
import type { GoodsCategoryFormDialogProps } from "../types";
import { ColorField } from "./color-field";

const FORM_ID = "goods-category-form";

const isSameColor = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export const GoodsCategoryFormDialog = ({
  open,
  onOpenChange,
  category,
}: GoodsCategoryFormDialogProps) => {
  const { create, update } = useGoodsCategoryMutations();

  const [serverError, setServerError] = useState<string | null>(null);

  const isPending = create.isPending || update.isPending;
  const isUsed = (category?.permits_count ?? 0) > 0;

  const handleOpenChange = (next: boolean) => {
    if (!next && isPending) return;

    onOpenChange(next);
  };

  const form = useForm({
    defaultValues: {
      name: category?.name ?? "",
      description: category?.description ?? "",
      color: category?.color ?? GOODS_CATEGORY_PRESET_COLORS[5],
      requires_vehicle: category?.requires_vehicle ?? false,
      is_active: category?.is_active ?? true,
    },
    listeners: {
      onChange: () => {
        setServerError(null);
      },
    },
    validators: {
      onSubmit: goodsCategoryFormSchema,
    },
    onSubmit: async ({ value, formApi }) => {
      setServerError(null);

      try {
        const parsed = v.parse(goodsCategoryFormSchema, value);

        if (category) {
          if (formApi.state.isDefaultValue) {
            onOpenChange(false);

            return;
          }

          await update.mutateAsync({
            id: category.id,
            input: {
              name: parsed.name,
              description: parsed.description,
              custom_color: isSameColor(parsed.color, category.default_color) ? null : parsed.color,
              requires_vehicle: parsed.requires_vehicle,
              is_active: parsed.is_active,
            },
          });
        } else {
          await create.mutateAsync({
            name: parsed.name,
            description: parsed.description,
            color: parsed.color,
            requires_vehicle: parsed.requires_vehicle,
          });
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
          <DialogTitle>{category ? `Ubah ${category.name}` : "Tambah kategori"}</DialogTitle>

          <DialogDescription>
            {category
              ? "Perbarui data kategori barang."
              : "Lengkapi data berikut untuk membuat kategori barang baru."}
          </DialogDescription>
        </DialogHeader>

        <form
          id={FORM_ID}
          className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto px-0.5"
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
                    <Label htmlFor={field.name}>Nama kategori</Label>

                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="Contoh: Sample produk"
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

            <form.Field name="description">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={field.name}>Deskripsi (opsional)</Label>

                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="Keterangan singkat kategori"
                      autoComplete="off"
                      disabled={isPending}
                      aria-invalid={isInvalid}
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

            <form.Field name="color">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                const canReset =
                  category && !isSameColor(field.state.value, category.default_color);

                return (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <Label>Warna</Label>

                      {canReset && (
                        <button
                          type="button"
                          className="text-xs text-muted-foreground hover:text-foreground transition-colors leading-none cursor-pointer"
                          aria-disabled={isPending}
                          disabled={isPending}
                          onClick={() => field.handleChange(category.default_color)}
                        >
                          Reset ke warna bawaan
                        </button>
                      )}
                    </div>

                    <div
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
                          e.preventDefault();
                        }
                      }}
                    >
                      <ColorField
                        value={field.state.value}
                        onChange={field.handleChange}
                        disabled={isPending}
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

            <form.Field name="requires_vehicle">
              {(field) => (
                <CheckboxField
                  id={field.name}
                  label="Wajib data kendaraan"
                  description={
                    isUsed
                      ? "Kategori sudah dipakai pada izin, sehingga aturan ini tidak dapat diubah."
                      : "No. Pol dan Driver wajib diisi, daftar barang menjadi opsional."
                  }
                  checked={field.state.value}
                  disabled={isUsed || isPending}
                  onCheckedChange={field.handleChange}
                />
              )}
            </form.Field>

            {category && (
              <form.Field name="is_active">
                {(field) => (
                  <CheckboxField
                    id={field.name}
                    label="Status aktif"
                    description="Jika dinonaktifkan, kategori tidak muncul di pilihan pengajuan izin."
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
