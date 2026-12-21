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
import { useUserMutations } from "../hooks/use-user-mutations";
import type { DeleteUserDialogProps } from "../types";

export const DeleteUserDialog = ({ open, onOpenChange, user }: DeleteUserDialogProps) => {
  const { deactivate } = useUserMutations();
  const { reset } = deactivate;

  const isPending = deactivate.isPending;
  const errorMessage = deactivate.isError ? toErrorMessage(deactivate.error) : null;

  useEffect(() => {
    if (open) reset();
  }, [open, reset]);

  const handleOpenChange = (next: boolean) => {
    if (!next && isPending) return;

    onOpenChange(next);
  };

  const onConfirm = () => {
    if (!user || isPending) return;

    deactivate.mutate(user.id, {
      onSuccess: () => onOpenChange(false),
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Hapus {user?.full_name ?? ""}?</DialogTitle>

          <DialogDescription>
            Akun pengguna akan dinonaktifkan dan dihapus dari daftar.
          </DialogDescription>
        </DialogHeader>

        {errorMessage && (
          <Alert variant="destructive" aria-live="polite">
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        <DialogFooter>
          <DialogClose disabled={isPending} render={<Button variant="outline">Batal</Button>} />

          <Button variant="destructive" disabled={isPending || !user} onClick={onConfirm}>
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
