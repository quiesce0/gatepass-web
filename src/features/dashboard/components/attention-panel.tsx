import { Alert02Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import type { DashboardAttention } from "../types";

export const AttentionPanel = ({ attention }: { attention: DashboardAttention }) => {
  const items = [
    attention.employees_without_approver
      ? {
          key: "no-approver",
          text: `${attention.employees_without_approver} karyawan belum punya atasan aktif`,
          detail: "Belum dapat mengajukan izin",
          link: true,
        }
      : null,
    attention.override_needed
      ? {
          key: "override",
          text: `${attention.override_needed} izin menunggu override admin`,
          detail: "Tahap atasan tidak memiliki penyetuju",
          link: false,
        }
      : null,
  ].filter((item) => item !== null);

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2">
      {items.map((item) => {
        const inner = (
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <HugeiconsIcon icon={Alert02Icon} size={15} strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{item.text}</p>
                <p className="truncate text-xs text-muted-foreground">{item.detail}</p>
              </div>
            </div>
            {item.link && (
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={15}
                className="shrink-0 text-muted-foreground"
              />
            )}
          </div>
        );

        return item.link ? (
          <Link
            key={item.key}
            to="/master/employees"
            search={{ without_approver: true }}
            className="block rounded-xl border border-amber-500/30 bg-amber-500/5 px-3.5 py-2.5 transition-colors hover:bg-amber-500/10 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {inner}
          </Link>
        ) : (
          <div
            key={item.key}
            className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-3.5 py-2.5"
          >
            {inner}
          </div>
        );
      })}
    </div>
  );
};
