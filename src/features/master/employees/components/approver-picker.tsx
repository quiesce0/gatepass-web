import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LEVEL_LABELS } from "../constants";
import type { ApproverCandidate } from "../types";
import { MAX_APPROVERS } from "../utils";

type ApproverPickerProps = {
  value: string[];
  onChange: (ids: string[]) => void;
  candidates: ApproverCandidate[];
  departmentNames: Record<string, string>;
  disabled?: boolean;
};

export const ApproverPicker = ({
  value,
  onChange,
  candidates,
  departmentNames,
  disabled,
}: ApproverPickerProps) => {
  const [query, setQuery] = useState("");

  const keyword = query.trim().toLowerCase();
  const visible = candidates
    .filter(
      (candidate) =>
        !keyword ||
        candidate.full_name.toLowerCase().includes(keyword) ||
        candidate.national_id.toLowerCase().includes(keyword),
    )
    .sort((a, b) => a.full_name.localeCompare(b.full_name));

  const isFull = value.length >= MAX_APPROVERS;

  const toggle = (id: string, checked: boolean) =>
    onChange(checked ? [...value, id] : value.filter((item) => item !== id));

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="approver-search">Atasan</Label>
        <span className="text-xs tabular-nums text-muted-foreground">
          {value.length}/{MAX_APPROVERS} dipilih
        </span>
      </div>

      <p className="text-xs text-muted-foreground">
        Salah satu atasan cukup untuk menyetujui izin. Tanpa atasan, karyawan belum dapat mengajukan
        izin.
      </p>

      <Input
        id="approver-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        // Enter di kolom cari tidak boleh mengirim form.
        onKeyDown={(e) => {
          if (e.key === "Enter") e.preventDefault();
        }}
        placeholder="Cari nama atau NIK atasan"
        aria-label="Cari atasan"
        autoComplete="off"
        disabled={disabled}
      />

      <div className="flex max-h-48 flex-col gap-1.5 overflow-y-auto">
        {visible.length === 0 ? (
          <p className="rounded-lg border border-dashed p-3 text-center text-xs text-muted-foreground">
            {candidates.length === 0
              ? "Belum ada karyawan aktif dengan level yang lebih tinggi."
              : "Atasan tidak ditemukan."}
          </p>
        ) : (
          visible.map((candidate) => {
            const checked = value.includes(candidate.id);
            const department = candidate.department_id
              ? departmentNames[candidate.department_id]
              : undefined;

            return (
              <Label
                key={candidate.id}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg border p-2.5 text-sm font-normal transition-colors hover:bg-muted/50"
              >
                <Checkbox
                  checked={checked}
                  disabled={disabled || (!checked && isFull)}
                  onCheckedChange={(next) => toggle(candidate.id, next === true)}
                />

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xsm font-medium">
                    {candidate.full_name}
                    {!candidate.is_active && (
                      <span className="ms-1.5 text-tiny font-normal text-destructive">
                        (nonaktif)
                      </span>
                    )}
                  </span>

                  <span className="block truncate text-tiny tabular-nums text-muted-foreground">
                    {[candidate.national_id, LEVEL_LABELS[candidate.level], department]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
              </Label>
            );
          })
        )}
      </div>
    </div>
  );
};
