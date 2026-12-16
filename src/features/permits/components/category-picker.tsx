import { cn } from "cn";
import type { CategoryOption } from "../types";

type CategoryPickerProps = {
  categories: CategoryOption[];
  value: string;
  onChange: (id: string) => void;
};

export const CategoryPicker = ({ categories, value, onChange }: CategoryPickerProps) => (
  <div
    role="radiogroup"
    aria-label="Kategori barang"
    className="grid grid-cols-1 gap-2 sm:grid-cols-2"
  >
    {categories.map((category) => {
      const selected = category.id === value;

      return (
        <label
          key={category.id}
          className={cn(
            "relative flex cursor-pointer flex-col gap-1 rounded-xl border border-l-4 p-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50",
            !selected && "hover:bg-muted/50",
          )}
          style={{
            borderLeftColor: category.color,
            ...(selected && {
              borderColor: category.color,
              backgroundColor: `${category.color}1A`,
            }),
          }}
        >
          <input
            type="radio"
            name="category_id"
            className="sr-only"
            checked={selected}
            onChange={() => onChange(category.id)}
          />

          <span className="flex items-center gap-2">
            <span
              className={cn(
                "flex size-4 shrink-0 items-center justify-center rounded-full border-2",
                !selected && "border-muted-foreground/40",
              )}
              style={selected ? { borderColor: category.color } : undefined}
              aria-hidden
            >
              {selected && (
                <span className="size-2 rounded-full" style={{ backgroundColor: category.color }} />
              )}
            </span>

            <span className="text-sm font-medium">{category.name}</span>
          </span>

          {category.description && (
            <span className="ps-6 text-xs text-muted-foreground">{category.description}</span>
          )}

          {category.requires_vehicle && (
            <span className="ps-6 text-tiny font-medium" style={{ color: category.color }}>
              Wajib data kendaraan
            </span>
          )}
        </label>
      );
    })}
  </div>
);
