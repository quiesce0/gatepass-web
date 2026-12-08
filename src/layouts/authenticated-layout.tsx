import { Outlet } from "@tanstack/react-router";
// import { AppHeader } from "@/components/navigation/app-header";

export const AuthenticatedLayout = () => (
  <>
    {/*<AppHeader />*/}

    <div className="mx-auto flex w-full flex-1 flex-col container px-5 py-6">
      <Outlet />
    </div>
  </>
);
