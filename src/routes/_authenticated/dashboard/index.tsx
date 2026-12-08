import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LogoutDialog } from "@/features/auth/components/logout-dialog";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { formatDate, formatDatePreset, formatRelativeDate } from "@/lib/utils/date";

export const Route = createFileRoute("/_authenticated/dashboard/")({
  component: DashboardPage,
});

function DashboardPage() {
  const { user } = Route.useRouteContext();
  const { logout } = useAuth();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);

  return (
    <main className="space-y-2">
      <pre className="text-sm">{JSON.stringify(user, null, 2)}</pre>
      <p>Login terakhir: {formatDate(user.last_login_at)}</p>
      <p>Tanggal panjang: {formatDatePreset(user.last_login_at, "dateLong")}</p>
      <p>Tanggal dan waktu: {formatDatePreset(user.last_login_at, "dateTimeLong")}</p>
      <p>Relatif: {formatRelativeDate(user.last_login_at)}</p>
      <p>{formatRelativeDate(user.last_login_at, "Belum pernah login")}</p>

      <Button variant="outline" onClick={() => setIsLogoutOpen(true)}>
        Keluar
      </Button>

      <LogoutDialog
        open={isLogoutOpen}
        onOpenChange={setIsLogoutOpen}
        isPending={logout.isPending}
        onConfirm={() => logout.mutate()}
      />
    </main>
  );
}
