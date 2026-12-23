import { useQuery } from "@tanstack/react-query";
import type { CSSProperties } from "react";
import { cn } from "cn";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { toErrorMessage } from "@/lib/utils/api";
import { OWNERSHIP_OPTIONS } from "../constants";
import { approvalFlowQuery } from "../queries";
import type {
  ApprovalFlowPreviewProps,
  CategoryPickerProps,
  OwnershipPickerProps,
  RequesterFieldProps,
} from "../types";
import { ApprovalFlow } from "./approval-flow";
import { FieldShell, INVALID_CLASS } from "./form-fields";

export const ApprovalFlowPreview = ({ requesterId }: ApprovalFlowPreviewProps) => {
  const { data, isLoading, error } = useQuery(approvalFlowQuery(requesterId));

  return (
    <div className="flex flex-col gap-1.5">
      <Label>Persetujuan dikirim ke</Label>

      {isLoading && (
        <div className="flex items-center gap-2 rounded-lg bg-muted/40 p-3 text-xs text-muted-foreground">
          <Spinner />
          Menghitung alur persetujuan...
        </div>
      )}

      {error && (
        <Alert variant="destructive" aria-live="polite">
          <AlertDescription>{toErrorMessage(error)}</AlertDescription>
        </Alert>
      )}

      {data && <ApprovalFlow steps={data} />}
    </div>
  );
};

export const RequesterField = ({
  id,
  requesters,
  value,
  error,
  disabled,
  onChange,
}: RequesterFieldProps) => {
  const options = requesters.map((requester) => ({
    id: requester.id,
    label: `${requester.employee_number} - ${requester.full_name}`,
  }));

  const canPick = options.length > 1;
  const selected = requesters.find((requester) => requester.id === value);
  const selectedOption = options.find((option) => option.id === value);

  return (
    <div className="flex flex-col gap-4">
      <FieldShell
        label="Karyawan"
        htmlFor={id}
        error={error}
        hint={canPick ? undefined : "Anda hanya dapat mengajukan untuk diri sendiri."}
      >
        <Combobox
          items={options.map((option) => option.label)}
          value={selectedOption?.label ?? null}
          onValueChange={(label) =>
            onChange(options.find((option) => option.label === label)?.id ?? "")
          }
        >
          <ComboboxInput
            id={id}
            placeholder="Cari NIK atau nama..."
            disabled={!canPick || disabled}
            aria-invalid={Boolean(error)}
            className={cn("w-full", error && INVALID_CLASS)}
          />

          <ComboboxContent>
            <ComboboxEmpty>Karyawan tidak ditemukan.</ComboboxEmpty>

            <ComboboxList>
              {(item) => {
                const separatorIndex = item.indexOf(" - ");

                return (
                  <ComboboxItem key={item} value={item}>
                    <span className="tabular-nums">{item.slice(0, separatorIndex)}</span>
                    <span className="text-muted-foreground">-</span>
                    <span>{item.slice(separatorIndex + 3)}</span>
                  </ComboboxItem>
                );
              }}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </FieldShell>

      {selected && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FieldShell label="NIK" htmlFor="requester_number">
              <Input id="requester_number" value={selected.employee_number} readOnly disabled />
            </FieldShell>

            <FieldShell label="Departemen" htmlFor="requester_department">
              <Input
                id="requester_department"
                value={selected.department?.name ?? "-"}
                readOnly
                disabled
              />
            </FieldShell>
          </div>

          <ApprovalFlowPreview requesterId={selected.id} />
        </>
      )}
    </div>
  );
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
          style={{ "--category": category.color } as CSSProperties}
          className={cn(
            "flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition-all",
            "has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2",
            "has-disabled:cursor-not-allowed has-disabled:opacity-60",
            selected
              ? "border-(--category) shadow-sm ring-0.5 ring-(--category) bg-(--category)/8"
              : "bg-background/20 hover:border-foreground/25 hover:bg-muted/40",
          )}
        >
          <input
            type="radio"
            name="category_id"
            value={category.id}
            className="sr-only"
            checked={selected}
            onChange={() => onChange(category.id)}
          />

          <span
            aria-hidden="true"
            className={cn(
              "mt-1 flex size-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
              selected ? "border-(--category)" : "border-muted-foreground/30",
            )}
          >
            <span
              className={cn(
                "size-2 rounded-full bg-(--category) transition-transform",
                selected ? "scale-100" : "scale-0",
              )}
            />
          </span>

          <span className="flex min-w-0 flex-1 flex-col gap-px">
            <span className="flex items-center justify-between gap-2">
              <span className="text-xsm font-semibold">{category.name}</span>
              <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-(--category)" />
            </span>

            {category.description && (
              <span className="text-xs leading-relaxed text-muted-foreground">
                {category.description}
              </span>
            )}
          </span>
        </label>
      );
    })}
  </div>
);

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
              "group flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-1.5 transition-all duration-200",
              "has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2",
              selected
                ? "border-foreground/35 bg-muted/30 text-foreground shadow-sm"
                : "border-border/60 text-muted-foreground hover:border-foreground/25 hover:text-foreground",
            )}
          >
            <input
              type="radio"
              name="ownership_status"
              value={option.value}
              className="sr-only"
              checked={selected}
              onChange={() => onChange(option.value)}
            />

            <span
              aria-hidden="true"
              className={cn(
                "flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                selected
                  ? "border-foreground"
                  : "border-muted-foreground/40 group-hover:border-foreground/50",
              )}
            >
              <span
                className={cn(
                  "size-2 rounded-full bg-foreground transition-transform",
                  selected ? "scale-100" : "scale-0",
                )}
              />
            </span>

            <span className="min-w-0 text-xsm font-medium leading-tight">{option.label}</span>
          </label>
        );
      })}
    </div>
  </FieldShell>
);
