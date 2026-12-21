import { cn } from "cn";
import { OWNERSHIP_OPTIONS } from "../constants";
import type { GoodsPermitFormInput } from "../schemas";
import { FieldShell } from "./form-parts";

type Ownership = GoodsPermitFormInput["ownership_status"];

type OwnershipPickerProps = {
  value: Ownership;
  onChange: (value: Ownership) => void;
};

export const OwnershipPicker = ({ value, onChange }: OwnershipPickerProps) => (
  <FieldShell label="Status barang">
    <div
      role="radiogroup"
      aria-label="Status barang"
      className="grid grid-cols-2 gap-2 sm:grid-cols-4"
    >
      {OWNERSHIP_OPTIONS.map((option) => {
        const selected = value === option.value;

        return (
          <label
            key={option.value}
            className={cn(
              "flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2 text-center text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50",
              selected ? "border-primary bg-primary/10 font-medium" : "hover:bg-muted/50",
            )}
          >
            <input
              type="radio"
              name="ownership_status"
              className="sr-only"
              checked={selected}
              onChange={() => onChange(option.value)}
            />

            {option.label}
          </label>
        );
      })}
    </div>
  </FieldShell>
);
