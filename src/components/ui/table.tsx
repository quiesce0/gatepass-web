import { cn } from "cn";
import type { ComponentProps, ReactNode } from "react";

interface TableProps extends ComponentProps<"table"> {
  isLoading?: boolean;
  toolbar?: ReactNode;
  footer?: ReactNode;
}

function Table({ className, isLoading = false, toolbar, footer, ...props }: TableProps) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-hidden rounded-xl border bg-card shadow-xs"
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden bg-primary/10 transition-opacity duration-200",
          isLoading ? "opacity-100" : "opacity-0",
        )}
      >
        <div className="h-full w-1/4 rounded-full bg-primary animate-loading-bar motion-reduce:w-full motion-reduce:animate-none motion-reduce:opacity-60" />
      </div>

      {toolbar && (
        <div data-slot="table-toolbar" className="border-b">
          {toolbar}
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <table
          data-slot="table"
          className={cn(
            "w-full caption-bottom border-separate border-spacing-0 text-sm",
            className,
          )}
          {...props}
        />
      </div>

      {footer && (
        <div data-slot="table-footer-bar" className="border-t bg-muted/40">
          {footer}
        </div>
      )}
    </div>
  );
}

function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("bg-foreground/3 [&_th]:border-b", className)}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child_td]:border-b-0", className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("bg-muted/40 font-medium [&_td]:border-t [&_td]:border-b-0", className)}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "group/row transition-colors duration-150 hover:bg-muted/40 has-aria-expanded:bg-muted/40 data-[state=selected]:bg-primary/5",
        className,
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-9 px-3 text-left align-middle text-[0.6875rem] font-semibold tracking-wide whitespace-nowrap text-muted-foreground uppercase first:pl-4 last:pr-4 has-[[role=checkbox]]:pe-0",
        className,
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "border-b border-border/60 px-3 py-2 align-middle whitespace-nowrap first:pl-4 last:pr-4 has-[[role=checkbox]]:pe-0",
        className,
      )}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("border-t py-2 text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow };
