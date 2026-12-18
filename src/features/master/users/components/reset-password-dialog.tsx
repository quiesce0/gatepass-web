import { useEffect } from "react";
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
import { Spinner } from "@/components/ui/spinner";
import { toErrorMessage } from "@/lib/utils/api";
import { useUserMutations } from "../hooks/use-user-mutations";
import { TemporaryPassword } from "./temporary-password";
import type { ResetPasswordDialogProps } from "../types";

export const ResetPasswordDialog = ({ open, onOpenChange, user }: ResetPasswordDialogProps) => {
  const { resetPassword } = useUserMutations();
  const { reset } = resetPassword;

  const isPending = resetPassword.isPending;
  const isSuccess = resetPassword.isSuccess;
  const temporaryPassword = resetPassword.data?.temporary_password ?? null;
  const errorMessage = resetPassword.isError ? toErrorMessage(resetPassword.error) : null;
  const userName = user?.full_name ?? "";

  useEffect(() => {
    if (open) reset();
  }, [open, reset]);

  const handleOpenChange = (next: boolean, details?: { reason?: string }) => {
    if (!next) {
      if (isPending) return;
      if (temporaryPassword !== null && details?.reason !== "close-press") return;
    }

    onOpenChange(next);
  };

  const handleReset = () => {
    if (!user || isPending) return;

    resetPassword.mutate(user.id);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>{isSuccess ? "Password Berhasil Direset" : "Reset Password?"}</DialogTitle>

          <DialogDescription>
            {isSuccess
              ? `Salin dan simpan password di bawah ini sebelum menutup jendela ini.`
              : `Anda akan mereset password akun ${userName}. Sesi pengguna ini akan diputus dan password lama tidak berlaku.`}
          </DialogDescription>
        </DialogHeader>

        {errorMessage && (
          <Alert variant="destructive" aria-live="polite">
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        {temporaryPassword !== null && <TemporaryPassword password={temporaryPassword} />}

        <DialogFooter>
          {isSuccess ? (
            <Button onClick={() => onOpenChange(false)}>Selesai</Button>
          ) : (
            <>
              <DialogClose disabled={isPending} render={<Button variant="outline">Batal</Button>} />

              <Button variant="destructive" disabled={isPending || !user} onClick={handleReset}>
                {isPending && <Spinner />}
                {isPending ? "Mereset..." : "Ya, Reset Password"}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
