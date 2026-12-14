import { Outlet, getRouteApi } from "@tanstack/react-router";
import { AppSidebar } from "@/components/shared/app-sidebar";
import { UserMenu } from "@/components/shared/user-menu";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { formatDate } from "@/lib/utils/date";
import { getGreeting } from "@/lib/utils/greeting";
import { getFirstName } from "@/lib/utils/string";

const routeApi = getRouteApi("/_authenticated");

export const AuthenticatedLayout = () => {
  const { user } = routeApi.useRouteContext();
  const name = getFirstName(user.full_name) || user.national_id;

  return (
    <SidebarProvider>
      <AppSidebar />

      <SidebarInset className="min-w-0 bg-transparent">
        <header className="sticky top-0 z-10 shrink-0 border-b border-sidebar-border bg-sidebar/60 backdrop-blur-xs transform-gpu">
          <div className="container mx-auto flex h-12 w-full items-center gap-3 px-4 lg:px-6">
            <SidebarTrigger aria-label="Toggle sidebar" className="-ms-1.5 shrink-0" />

            <div className="flex min-w-0 flex-1 items-center gap-3">
              <p className="truncate text-sm font-medium">
                {getGreeting()}, {name}
              </p>

              <div className="h-5 w-px shrink-0 bg-border" />

              <p className="truncate text-xs text-muted-foreground">
                {formatDate(new Date(), "EEEE, dd MMMM yyyy")}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <ThemeToggle />
              <div className="h-5 w-px bg-border" />
              <UserMenu variant="header" />
            </div>
          </div>
        </header>

        <main className="container mx-auto flex min-h-0 w-full min-w-0 flex-1 flex-col px-4 py-5 sm:py-6 lg:px-6">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};
