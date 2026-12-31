import { cn } from "cn";
import { useId } from "react";
import type { ErrorShellProps, ErrorTone } from "@/types/components/error";

const tones: Record<ErrorTone, string> = {
  destructive: "from-destructive/30 to-destructive/5",
  primary: "from-primary/30 to-primary/5",
};

export const ErrorShell = ({
  tone,
  code,
  title,
  description,
  details,
  actions,
  meta,
  role,
}: ErrorShellProps) => {
  const titleId = useId();

  return (
    <section
      role={role}
      aria-labelledby={titleId}
      className="flex flex-1 items-center text-foreground"
    >
      <div className="mx-auto grid w-full max-w-5xl items-center gap-4 px-6 py-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-10 lg:py-16">
        <div
          aria-hidden
          className={cn(
            "order-first w-fit bg-linear-to-b bg-clip-text px-[0.08em] text-[clamp(4.5rem,15vw,10rem)] leading-none font-semibold tracking-tight whitespace-nowrap text-transparent select-none lg:order-last lg:justify-self-end",
            tones[tone],
          )}
        >
          {code}
        </div>

        <div className="flex max-w-lg flex-col gap-8">
          <div className="flex flex-col gap-5">
            <header className="space-y-2.5">
              <h1 id={titleId} className="text-2xl font-semibold tracking-tight text-balance">
                {title}
              </h1>
              <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
                {description}
              </p>
            </header>

            {details}

            {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
          </div>

          {meta && (
            <dl className="flex max-w-full items-baseline gap-2 border-t border-muted-foreground/60 pt-4 text-xs">
              <dt className="shrink-0 text-muted-foreground">{meta.label}</dt>
              <dd className="min-w-0 truncate font-mono text-foreground">{meta.value}</dd>
            </dl>
          )}
        </div>
      </div>
    </section>
  );
};
