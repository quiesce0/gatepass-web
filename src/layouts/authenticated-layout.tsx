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
    <SidebarInset className="min-w-0 bg-transparent">
      <header className="sticky top-0 z-10 shrink-0 border-b border-sidebar-border bg-sidebar/60 backdrop-blur-md">
        <div className="container mx-auto flex h-16 w-full items-center gap-2 px-4 sm:px-5">
          <SidebarTrigger className="-ms-1.5 shrink-0" />
          <Separator
            orientation="vertical"
            className="mx-1 h-4 data-vertical:self-center bg-sidebar-border"
          />

          <div className="min-w-0 flex-1 overflow-hidden">
            <AppBreadcrumb />
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <ThemeToggle />
            <NotificationButton />
          </div>
        </div>
      </header>

      <div className="container mx-auto flex w-full flex-1 flex-col px-4 py-6 sm:px-5">
        <Outlet />
      </div>
    </SidebarInset>
  </SidebarProvider>
);
