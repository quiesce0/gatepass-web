import {
  EyeClosedIcon,
  EyeIcon,
  LoaderCircleIcon,
  LockKeyIcon,
  Mail01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useForm } from "@tanstack/react-form";
import { useRouter, useSearch } from "@tanstack/react-router";
import { cn } from "cn";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useLoadingStates } from "@/hooks/use-loading-states";
import { loginSchema } from "@/features/auth/schemas";

export const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const router = useRouter();
  const { redirect } = useSearch({ from: "/auth/" });
  const { login } = useAuth();
  const { isRouterLoading } = useLoadingStates();

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onSubmit: loginSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);

      try {
        await login.mutateAsync(value);
        router.history.push(redirect ?? "/");
      } catch (error) {
        setServerError(error instanceof Error ? error.message : "Terjadi kesalahan.");
      }
    },
  });

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
    >
      {serverError && (
        <Alert variant="destructive">
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}
      <form.Field name="email">
        {(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor={field.name}>Email</Label>
            <div className="relative">
              <HugeiconsIcon
                icon={Mail01Icon}
                size={16}
                strokeWidth={2}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id={field.name}
                name={field.name}
                type="email"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="cloud@strife.com"
                autoComplete="email"
                className="ps-9"
              />
            </div>
            {field.state.meta.isTouched && !field.state.meta.isValid && (
              <p className="text-xs text-destructive">{field.state.meta.errors[0]?.message}</p>
            )}
          </div>
        )}
      </form.Field>

      <form.Field name="password">
        {(field) => {
          const isPasswordNotEmpty = !!field.state.value;

          return (
            <div className="flex flex-col gap-2">
              <Label htmlFor={field.name}>Password</Label>
              <div className="relative">
                <HugeiconsIcon
                  icon={LockKeyIcon}
                  size={16}
                  strokeWidth={2}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id={field.name}
                  name={field.name}
                  type={showPassword ? "text" : "password"}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="******"
                  autoComplete="current-password"
                  className="pe-10 ps-9"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className={cn(
                    "absolute inset-y-1/2 right-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-all duration-200 hover:text-foreground focus-visible:text-foreground focus-visible:outline-none",
                    isPasswordNotEmpty
                      ? "opacity-100 pointer-events-auto"
                      : "opacity-0 pointer-events-none",
                  )}
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                >
                  <HugeiconsIcon
                    icon={showPassword ? EyeIcon : EyeClosedIcon}
                    size={16}
                    strokeWidth={2}
                  />
                </button>
              </div>
              {field.state.meta.isTouched && !field.state.meta.isValid && (
                <p className="text-xs text-destructive">{field.state.meta.errors[0]?.message}</p>
              )}
            </div>
          );
        }}
      </form.Field>

      <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
        {([canSubmit, isSubmitting]) => (
          <Button
            type="submit"
            className="w-full"
            disabled={!canSubmit || isSubmitting || isRouterLoading}
          >
            {isSubmitting && (
              <HugeiconsIcon icon={LoaderCircleIcon} strokeWidth={2} className="animate-spin" />
            )}
            {isSubmitting ? "Sedang masuk..." : "Masuk"}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
};
