import { Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_ITEM_ROWS } from "../constants";
import type { ItemRow } from "../types";
import { newItemRow } from "../utils";

type GoodsItemRowsProps = {
  rows: ItemRow[];
  onChange: (rows: ItemRow[]) => void;
};

export const GoodsItemRows = ({ rows, onChange }: GoodsItemRowsProps) => {
  const update = (key: string, patch: Partial<ItemRow>) =>
    onChange(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  const remove = (key: string) => {
    const next = rows.filter((row) => row.key !== key);

    onChange(next.length > 0 ? next : [newItemRow()]);
  };

  return (
    <div className="flex flex-col gap-2">
      {rows.map((row, index) => (
        <div key={row.key} className="grid grid-cols-[1fr_auto] items-start gap-2 sm:grid-cols-[1fr_9rem_auto]">
          <Input
            value={row.item_name}
            onChange={(e) => update(row.key, { item_name: e.target.value })}
            placeholder="Nama barang"
            aria-label={`Nama barang ${index + 1}`}
            autoComplete="off"
            className="col-span-1"
          />

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="sm:order-last"
            onClick={() => remove(row.key)}
            aria-label={`Hapus barang ${index + 1}`}
          >
            <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
          </Button>

          <Input
            value={row.qty}
            onChange={(e) => update(row.key, { qty: e.target.value })}
            placeholder="Qty, mis. 2 pcs"
            aria-label={`Qty barang ${index + 1}`}
            autoComplete="off"
            maxLength={50}
            className="col-span-2 sm:col-span-1"
          />
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        disabled={rows.length >= MAX_ITEM_ROWS}
        onClick={() => onChange([...rows, newItemRow()])}
      >
        + Tambah barang
      </Button>
    </div>
  );
};
