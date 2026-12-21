import { useEffect } from "react";
import { LoaderCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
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
import { toErrorMessage } from "@/lib/utils/api";
import { useDepartmentMutations } from "../hooks/use-department-mutations";
import type { DeleteDepartmentDialogProps } from "../types";

export const DeleteDepartmentDialog = ({
  open,
  onOpenChange,
  department,
}: DeleteDepartmentDialogProps) => {
  const { remove } = useDepartmentMutations();
  const { reset } = remove;

  const isPending = remove.isPending;
  const errorMessage = remove.isError ? toErrorMessage(remove.error) : null;

  useEffect(() => {
    if (open) reset();
  }, [open, reset]);

  const handleOpenChange = (next: boolean) => {
    if (!next && isPending) return;

    onOpenChange(next);
  };

  const onConfirm = () => {
    if (!department || isPending) return;

    remove.mutate(department.id, {
      onSuccess: () => onOpenChange(false),
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus {department?.name ?? ""}?</DialogTitle>

          <DialogDescription>
            Departemen yang belum dipakai akan dihapus dari daftar. Bila sudah dipakai karyawan atau
            izin, departemen hanya dinonaktifkan.
          </DialogDescription>
        </DialogHeader>

        {errorMessage && (
          <Alert variant="destructive" aria-live="polite">
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        <DialogFooter>
          <DialogClose disabled={isPending} render={<Button variant="outline">Batal</Button>} />

          <Button variant="destructive" disabled={isPending || !department} onClick={onConfirm}>
            {isPending && (
              <HugeiconsIcon icon={LoaderCircleIcon} strokeWidth={2} className="animate-spin" />
            )}

            {isPending ? "Memproses..." : "Hapus"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
