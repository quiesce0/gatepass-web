import { cn } from "cn";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import type { GoodsPermitOptions } from "../types";
import { ApprovalFlowPreview } from "./approval-flow-preview";
import { FieldShell, invalidClass } from "./form-parts";

type RequesterFieldProps = {
  id: string;
  requesters: GoodsPermitOptions["requesters"];
  value: string;
  error?: string;
  disabled: boolean;
  onChange: (id: string) => void;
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
            className={cn("w-full", error && invalidClass)}
          />

          <ComboboxContent>
            <ComboboxEmpty>Karyawan tidak ditemukan.</ComboboxEmpty>

            <ComboboxList>
              {(item) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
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
