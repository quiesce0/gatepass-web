import {
  EyeClosedIcon,
  EyeIcon,
  LoaderCircleIcon,
  LockKeyIcon,
  HashtagIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useForm } from "@tanstack/react-form";
import { useRouter, useSearch } from "@tanstack/react-router";
import { cn } from "cn";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { loginSchema } from "@/features/auth/schemas";
import { useLoadingStates } from "@/hooks/use-loading-states";
import { toErrorMessage } from "@/lib/utils/api";

export const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const router = useRouter();
  const { redirect } = useSearch({ from: "/auth/" });
  const { login } = useAuth();
  const { isRouterLoading } = useLoadingStates();

  const form = useForm({
    defaultValues: {
      employee_number: "",
      password: "",
      remember_me: false,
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
        setServerError(toErrorMessage(error));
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
        <Alert variant="destructive" aria-live="polite">
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      )}

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <fieldset disabled={isSubmitting || isRouterLoading} className="contents">
            <form.Field name="employee_number">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={field.name}>NIK</Label>

                    <div className="relative">
                      <HugeiconsIcon
                        icon={HashtagIcon}
                        size={16}
                        strokeWidth={2}
                        className={cn(
                          "pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 transition-colors",
                          isInvalid ? "text-destructive" : "text-muted-foreground",
                        )}
                      />

                      <Input
                        id={field.name}
                        name={field.name}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => {
                          const numericValue = e.target.value.replace(/\D/g, "");
                          field.handleChange(numericValue);
                        }}
                        placeholder="6 digit terakhir"
                        autoComplete="username"
                        maxLength={6}
                        aria-invalid={isInvalid}
                        className={cn(
                          "ps-9",
                          isInvalid &&
                          "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20",
                        )}
                      />
                    </div>

                    {isInvalid && (
                      <p className="text-xs text-destructive">{field.state.meta.errors[0]?.message}</p>
                    )}
                  </div>
                );
              }}
            </form.Field>

            <form.Field name="password">
              {(field) => {
                const isPasswordNotEmpty = !!field.state.value;
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

                return (
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={field.name}>Password</Label>

                    <div className="relative">
                      <HugeiconsIcon
                        icon={LockKeyIcon}
                        size={16}
                        strokeWidth={2}
                        className={cn(
                          "pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 transition-colors",
                          isInvalid ? "text-destructive" : "text-muted-foreground",
                        )}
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
                        aria-invalid={isInvalid}
                        className={cn(
                          "pe-10 ps-9",
                          isInvalid &&
                          "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20",
                        )}
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        tabIndex={isPasswordNotEmpty ? 0 : -1}
                        className={cn(
                          "absolute top-1/2 right-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-all duration-200 hover:text-foreground focus-visible:text-foreground focus-visible:outline-none",
                          isPasswordNotEmpty
                            ? "pointer-events-auto opacity-100"
                            : "pointer-events-none opacity-0",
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

                    {isInvalid && (
                      <p className="text-xs text-destructive">{field.state.meta.errors[0]?.message}</p>
                    )}
                  </div>
                );
              }}
            </form.Field>

            <form.Field name="remember_me">
              {(field) => (
                <div className="-mt-2 flex items-center gap-2">
                  <Checkbox
                    id={field.name}
                    name={field.name}
                    checked={field.state.value}
                    onBlur={field.handleBlur}
                    onCheckedChange={(checked) => field.handleChange(checked === true)}
                  />

                  <Label
                    htmlFor={field.name}
                    className="cursor-pointer text-xs font-normal text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Ingat saya
                  </Label>
                </div>
              )}
            </form.Field>
          </fieldset>
        )}
      </form.Subscribe>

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
