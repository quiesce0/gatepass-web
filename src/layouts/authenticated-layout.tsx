import { Outlet, getRouteApi } from "@tanstack/react-router";
import { AppSidebar } from "@/components/shared/app-sidebar";
import { UserMenu } from "@/components/shared/user-menu";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { formatDate } from "@/lib/utils/date";
import { getGreeting } from "@/lib/utils/greeting";
import { getFirstName } from "@/lib/utils/string";

const routeApi = getRouteApi("/_authenticated");

export const AuthenticatedLayout = () => {
  const { user } = routeApi.useRouteContext();
  const name = getFirstName(user.full_name) || user.employee_number;

  return (
    <SidebarProvider>
      <AppSidebar />

      <SidebarInset className="min-w-0 bg-transparent">
        <header className="sticky top-0 z-10 shrink-0 border-b border-sidebar-border bg-sidebar/60 backdrop-blur-md transform-gpu">
          <div className="container mx-auto flex h-12 w-full min-w-0 items-center gap-2 px-3 sm:gap-3 sm:px-4 lg:px-6">
            <SidebarTrigger aria-label="Toggle sidebar" className="-ms-1.5 shrink-0" />

            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
              <p className="min-w-0 truncate text-sm font-medium">
                {getGreeting()}, {name}
              </p>

              <div className="hidden h-5 w-px shrink-0 bg-border sm:block" />

              <p className="hidden shrink-0 text-xs text-muted-foreground md:block">
                {formatDate(new Date(), "EEEE, dd MMMM yyyy")}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <ThemeToggle />

              <div className="mx-0.5 h-5 w-px bg-border sm:mx-0" />

              <UserMenu variant="header" />
            </div>
          </div>
        </header>

        <main className="container mx-auto flex min-h-0 w-full min-w-0 flex-1 flex-col px-3 py-4 sm:px-4 sm:py-5 lg:px-6 lg:py-6">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};
