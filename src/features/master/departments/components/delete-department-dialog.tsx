import { LoaderCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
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
import { useDepartmentMutations } from "../hooks/use-department-mutations";
import type { Department } from "../types";

type DeleteDepartmentDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  department: Department | null;
};

export const DeleteDepartmentDialog = ({
  open,
  onOpenChange,
  department,
}: DeleteDepartmentDialogProps) => {
  const { remove } = useDepartmentMutations();

  const onConfirm = async () => {
    if (!department) return;

    try {
      await remove.mutateAsync(department.id);
      onOpenChange(false);
    } catch {
      // Pesan galat sudah ditampilkan lewat toast oleh mutasi.
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus {department?.name}?</DialogTitle>

          <DialogDescription>
            Departemen yang belum dipakai akan dihapus. Bila sudah dipakai karyawan atau izin,
            departemen hanya dinonaktifkan.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose
            disabled={remove.isPending}
            render={<Button variant="outline">Batal</Button>}
          />

          <Button variant="destructive" disabled={remove.isPending} onClick={onConfirm}>
            {remove.isPending && (
              <HugeiconsIcon icon={LoaderCircleIcon} strokeWidth={2} className="animate-spin" />
            )}

            {remove.isPending ? "Memproses..." : "Hapus"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
