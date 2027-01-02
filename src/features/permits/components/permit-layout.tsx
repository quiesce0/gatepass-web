import { cn } from "cn";
import type { Key, ReactNode } from "react";
import { API_ORIGIN } from "@/lib/http";

export const PERMIT_PAGE = "mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-4 sm:gap-5";
export const PERMIT_PUBLIC_PADDING = "px-4 pt-4 pb-6 sm:px-6 sm:pt-6 sm:pb-8 lg:px-8 lg:pt-8 xl:pt-10";
export const PERMIT_GRID = "grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]";
export const PERMIT_COLUMN = "flex min-w-0 flex-col gap-4";

export const DetailList = ({ children }: { children: ReactNode }) => (
  <dl className="grid min-w-0 grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">{children}</dl>
);

export const DetailItem = ({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) => (
  <div className={cn("flex min-w-0 flex-col gap-0.5", className)}>
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="text-sm font-medium whitespace-pre-wrap wrap-break-word tabular-nums">
      {children}
    </dd>
  </div>
);

export const CategoryLabel = ({ name, color }: { name: string; color?: string | null }) => (
  <span className="inline-flex items-center gap-2">
    <span
      className="size-2.5 shrink-0 rounded-full ring-1 ring-border"
      style={{ backgroundColor: color ?? undefined }}
      aria-hidden="true"
    />
    {name}
  </span>
);

export const ItemsTable = ({ items }: { items: { key: Key; name: string; qty: ReactNode }[] }) => {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">Tidak ada rincian barang.</p>;
  }

  return (
    <div className="overflow-hidden rounded-lg border bg-background/20">
      <div className="overflow-x-auto">
        <table className="w-full min-w-80 text-left text-xs">
          <thead className="border-b bg-muted/40 text-muted-foreground">
            <tr>
              <th className="w-11 px-3.5 py-2.5 font-medium">No</th>
              <th className="px-3.5 py-2.5 font-medium">Nama Barang</th>
              <th className="w-28 px-3.5 py-2.5 text-right font-medium">Jumlah</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {items.map((item, index) => (
              <tr key={item.key} className="transition-colors hover:bg-muted/30">
                <td className="px-3.5 py-2.5 tabular-nums text-muted-foreground">{index + 1}</td>
                <td className="px-3.5 py-2.5 font-medium wrap-break-word">{item.name}</td>
                <td className="px-3.5 py-2.5 text-right tabular-nums">{item.qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AttachmentsGrid = ({
  attachments,
}: {
  attachments: { id: string; original_name: string; url: string }[];
}) => {
  if (attachments.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-medium text-muted-foreground">Foto barang</h3>
        <span className="text-xs tabular-nums text-muted-foreground">
          {attachments.length} foto
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {attachments.map((attachment) => {
          const href = attachment.url.startsWith("http")
            ? attachment.url
            : `${API_ORIGIN}${attachment.url}`;

          return (
            <a key={attachment.id} href={href} target="_blank" rel="noreferrer">
              <img
                src={href}
                alt={attachment.original_name}
                loading="lazy"
                className="aspect-square w-full rounded-md bg-muted object-cover"
              />
            </a>
          );
        })}
      </div>
    </div>
  );
};

