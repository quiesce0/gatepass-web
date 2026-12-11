import { useState } from "react";
import { getRouteApi, Link } from "@tanstack/react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import { ResetPasswordIcon, Logout01Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { LogoutDialog } from "@/features/auth/components/logout-dialog";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { getAvatarUrl } from "@/lib/utils/avatar";

const routeApi = getRouteApi("/_authenticated");

export const SidebarProfileMenu = () => {
  const { user } = routeApi.useRouteContext();
  const { logout } = useAuth();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger render={<SidebarMenuButton size="lg" variant="outline" />}>
              <Avatar>
                <AvatarImage src={getAvatarUrl({ seed: user.id })} alt={user.full_name} />
                <AvatarFallback>{user.full_name?.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate text-xs font-medium">{user.full_name}</span>
                <span className="truncate text-xs text-muted-foreground">{user.email}</span>
              </div>
              <HugeiconsIcon
                icon={UnfoldMoreIcon}
                size={8}
                strokeWidth={2}
                className="ml-auto text-muted-foreground"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" sideOffset={8}>
              <DropdownMenuItem render={<Link to="/" />}>
                <HugeiconsIcon icon={ResetPasswordIcon} strokeWidth={2} />
                Ganti password
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => setIsLogoutOpen(true)}>
                <HugeiconsIcon icon={Logout01Icon} strokeWidth={2} />
                Keluar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>

      <LogoutDialog
        open={isLogoutOpen}
        onOpenChange={setIsLogoutOpen}
        isPending={logout.isPending}
        onConfirm={() => logout.mutate()}
      />
    </>
  );
};
