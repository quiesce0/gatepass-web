import { Link, useMatches, type LinkProps } from "@tanstack/react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";

declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    breadcrumb?: string;
  }
}

export const AppBreadcrumb = () => {
  const matches = useMatches();
  const crumbs = matches.filter((match) => match.staticData.breadcrumb);

  if (crumbs.length === 0) {
    return null;
  }

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-1.5 text-sm">
        {crumbs.map((match, index) => {
          const isLast = index === crumbs.length - 1;

          return (
            <li
              key={match.id}
              className={cn("min-w-0 items-center gap-1.5", isLast ? "flex" : "hidden sm:flex")}
            >
              {isLast ? (
                <span aria-current="page" className="truncate font-medium text-foreground">
                  {match.staticData.breadcrumb}
                </span>
              ) : (
                <>
                  <Link
                    to={match.fullPath as LinkProps["to"]}
                    params={match.params as LinkProps["params"]}
                    className="truncate text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {match.staticData.breadcrumb}
                  </Link>
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    strokeWidth={2}
                    className="size-3.5 shrink-0 text-muted-foreground/60"
                  />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
