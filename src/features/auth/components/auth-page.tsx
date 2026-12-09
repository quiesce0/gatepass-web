import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useEffect, useId, useState } from "react";
import { LoginForm } from "@/features/auth/components/login-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { UNAUTHORIZED_MESSAGE } from "@/features/auth/constants";
import { APP_LOGO } from "@/constants/app";

const routeApi = getRouteApi("/auth/");

export const AuthPage = () => {
  const titleId = useId();
  const navigate = useNavigate();
  const { reason } = routeApi.useSearch();

  const [showUnauthorized] = useState(reason === "unauthorized");

  useEffect(() => {
    if (reason !== "unauthorized") return;

    void navigate({
      to: "/auth",
      search: (prev) => {
        const { reason: _, ...rest } = prev;
        return rest;
      },
      replace: true,
    });
  }, [navigate, reason]);

  const notice = showUnauthorized ? UNAUTHORIZED_MESSAGE : null;

  return (
    <section
      aria-labelledby={titleId}
      className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-10 text-foreground sm:px-6"
    >
      <div className="relative isolate w-full max-w-md overflow-hidden rounded-lg border border-border bg-background shadow-md">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-72 bg-[linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] bg-size-[28px_28px] text-[oklch(68%_0.09_139.05)]/5 dark:text-[oklch(78%_0.09_139.05)]/10 mask-[radial-gradient(ellipse_85%_100%_at_0%_0%,black_0%,rgba(0,0,0,0.4)_55%,transparent_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(ellipse_100%_100%_at_0%_0%_in_oklch,oklch(68%_0.09_139.05/0.16)_0%,oklch(88%_0.06_139.05/0.30)_25%,oklch(97.5%_0.02_130/0.55)_50%,oklch(99.5%_0.01_125/0.30)_75%,oklch(100%_0_0/0)_100%)] dark:bg-[radial-gradient(ellipse_100%_100%_at_0%_0%_in_oklch,oklch(68%_0.09_139.05/0.20)_0%,oklch(50%_0.07_139.05/0.22)_25%,oklch(32%_0.04_139.05/0.25)_50%,oklch(22%_0.02_139.05/0.12)_75%,oklch(15%_0.01_139.05/0)_100%)]"
        />

        <div className="flex flex-col gap-8 px-6 sm:px-8 py-10 sm:py-12">
          <header className="flex flex-col items-center gap-4 text-center">
            <div className="flex items-center gap-2">
              <img
                src={APP_LOGO}
                alt=""
                loading="eager"
                draggable="false"
                className="h-7 w-auto object-contain"
              />
            </div>

            <div className="space-y-1.5">
              <h1 id={titleId} className="text-2xl font-semibold tracking-tighter sm:text-3xl">
                Selamat datang
              </h1>
              <p className="text-sm text-muted-foreground">Silakan lengkapi kredensial Anda.</p>
            </div>
          </header>

          <div className="space-y-4">
            {notice && (
              <Alert variant="destructive">
                <AlertDescription>{notice}</AlertDescription>
              </Alert>
            )}
            <LoginForm />
          </div>

          <p className="text-center text-xs text-muted-foreground">
            Mengalami kendala? Hubungi administrator
          </p>
        </div>
      </div>
    </section>
  );
};
