import { Outlet } from "@tanstack/react-router";
import { AppBreadcrumb } from "@/components/shared/app-breadcrumb";
import { AppSidebar } from "@/components/shared/app-sidebar";
import { NotificationButton } from "@/components/shared/notification-button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

export const AuthenticatedLayout = () => (
  <SidebarProvider>
    <AppSidebar />
    <SidebarInset className="bg-transparent">
      <header className="flex h-14 shrink-0 items-center gap-2 px-5">
        <SidebarTrigger />
        <Separator orientation="vertical" className="mx-1 h-4" />
        <AppBreadcrumb />
        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <NotificationButton />
        </div>
      </header>
      <div className="mx-auto flex w-full flex-1 flex-col container px-5 py-6">
        <Outlet />
      </div>
    </SidebarInset>
  </SidebarProvider>
);
