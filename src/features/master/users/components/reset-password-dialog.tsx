import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUserMutations } from "../hooks/use-user-mutations";
import type { User } from "../types";
import { TemporaryPassword } from "./temporary-password";

export const ResetPasswordDialog = ({ user, onClose }: { user: User; onClose: () => void }) => {
  const { resetPassword } = useUserMutations();

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reset password {user.full_name}</DialogTitle>
        </DialogHeader>

        {resetPassword.data ? (
          <TemporaryPassword password={resetPassword.data.temporary_password} />
        ) : (
          <>
            <p className="text-sm">Sesi pengguna ini akan diputus dan password lama tidak berlaku.</p>
            <Button disabled={resetPassword.isPending} onClick={() => resetPassword.mutate(user.id)}>
              Reset password
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
