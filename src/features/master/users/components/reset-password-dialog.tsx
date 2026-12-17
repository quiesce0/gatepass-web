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
import { Spinner } from "@/components/ui/spinner";
import { useUserMutations } from "../hooks/use-user-mutations";
import type { User } from "../types";
import { TemporaryPassword } from "./temporary-password";

type ResetPasswordDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
};

export const ResetPasswordDialog = ({ open, onOpenChange, user }: ResetPasswordDialogProps) => {
  const { resetPassword } = useUserMutations();

  const isPending = resetPassword.isPending;
  const isSuccess = Boolean(resetPassword.data);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {user && (
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>{isSuccess ? "Password Berhasil Direset" : "Reset Password?"}</DialogTitle>
            <DialogDescription>
              {isSuccess
                ? `Password baru untuk ${user.full_name} berhasil dibuat.`
                : `Anda akan mereset password akun ${user.full_name}. Sesi pengguna ini akan diputus dan password lama tidak berlaku.`}
            </DialogDescription>
          </DialogHeader>

          {isSuccess && <TemporaryPassword password={resetPassword.data!.temporary_password} />}

          <DialogFooter>
            {isSuccess ? (
              <Button onClick={() => onOpenChange(false)}>Selesai</Button>
            ) : (
              <>
                <DialogClose
                  disabled={isPending}
                  render={<Button variant="outline">Batal</Button>}
                />
                <Button
                  variant="destructive"
                  disabled={isPending}
                  onClick={() => user && resetPassword.mutate(user.id)}
                >
                  {isPending && <Spinner />}
                  {isPending ? "Mereset..." : "Ya, Reset Password"}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
};
