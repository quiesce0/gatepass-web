import { useRef } from "react";
import { Delete02Icon, PlusIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_ITEM_ROWS } from "../constants";
import type { GoodsItemRowsProps, ItemRow } from "../types";
import { newItemRow } from "../utils";

export const GoodsItemRows = ({ rows, onChange }: GoodsItemRowsProps) => {
  const nameRefs = useRef<Map<string, HTMLInputElement>>(new Map());
  const qtyRefs = useRef<Map<string, HTMLInputElement>>(new Map());

  const update = (key: string, patch: Partial<ItemRow>) => {
    onChange(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  };

  const remove = (key: string) => {
    const next = rows.filter((row) => row.key !== key);
    onChange(next.length > 0 ? next : [newItemRow()]);
  };

  const appendRowAndFocus = () => {
    if (rows.length >= MAX_ITEM_ROWS) return;

    const nextRow = newItemRow();
    onChange([...rows, nextRow]);

    requestAnimationFrame(() => {
      nameRefs.current.get(nextRow.key)?.focus();
    });
  };

  return (
    <div className="flex min-w-0 flex-col gap-2">
      {rows.map((row, index) => {
        const isLast = index === rows.length - 1;
        const canAddMore = rows.length < MAX_ITEM_ROWS;

        return (
          <div
            key={row.key}
            className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(5rem,6rem)_2.25rem] items-center gap-1.5 sm:grid-cols-[minmax(0,1fr)_minmax(8rem,9rem)_2.25rem] sm:gap-2"
          >
            <Input
              ref={(el) => {
                if (el) nameRefs.current.set(row.key, el);
                else nameRefs.current.delete(row.key);
              }}
              value={row.item_name}
              onChange={(e) => update(row.key, { item_name: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  qtyRefs.current.get(row.key)?.focus();
                }
              }}
              placeholder="Nama barang"
              aria-label={`Nama barang ${index + 1}`}
              autoComplete="off"
              className="min-w-0"
            />

            <Input
              ref={(el) => {
                if (el) qtyRefs.current.set(row.key, el);
                else qtyRefs.current.delete(row.key);
              }}
              value={row.qty}
              onChange={(e) => update(row.key, { qty: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  if (isLast && canAddMore && row.item_name.trim() !== "") {
                    e.preventDefault();
                    appendRowAndFocus();
                  } else if (!isLast) {
                    e.preventDefault();
                    const nextKey = rows[index + 1]?.key;
                    if (nextKey) nameRefs.current.get(nextKey)?.focus();
                  }
                }
              }}
              placeholder="Qty"
              aria-label={`Qty barang ${index + 1}`}
              autoComplete="off"
              maxLength={50}
              className="min-w-0"
            />

            <Button
              type="button"
              variant="destructive"
              size="icon-lg"
              className="shrink-0"
              onClick={() => remove(row.key)}
              disabled={rows.length === 1}
              aria-label={`Hapus barang ${index + 1}`}
            >
              <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
            </Button>
          </div>
        );
      })}

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-full"
        disabled={rows.length >= MAX_ITEM_ROWS}
        onClick={appendRowAndFocus}
      >
        <HugeiconsIcon icon={PlusIcon} strokeWidth={2} />
        Tambah barang
      </Button>
    </div>
  );
};
