import { useQuery } from "@tanstack/react-query";
import { useRef, useState, type CSSProperties } from "react";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";
import { DatePicker } from "@/components/shared/date-picker";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import { toErrorMessage } from "@/lib/utils/api";
import {
  INVALID_CLASS,
  MAX_ITEM_ROWS,
  OWNERSHIP_OPTIONS,
  PHOTO_ACCEPT,
  PHOTO_MAX_COUNT,
  PHOTO_MAX_SIZE_MB,
} from "../constants";
import { approvalFlowQuery } from "../queries";
import type {
  ApprovalFlowPreviewProps,
  BaseFieldProps,
  CategoryPickerProps,
  FieldShellProps,
  FormSectionProps,
  GoodsItemRowsProps,
  ItemRow,
  OwnershipPickerProps,
  PhotoPreviewProps,
  PhotoUploaderProps,
  RequesterFieldProps,
  TextareaFieldProps,
  TextFieldProps,
  TimeInputProps,
} from "../types";
import { formatTime24, newItemRow } from "../utils";
import { ApprovalFlow } from "./permit-detail-page";

type PhotoFile = {
  id: string;
  file: File;
};

export const FormSection = ({ step, title, description, children }: FormSectionProps) => (
  <section className="flex flex-col gap-4 rounded-lg border bg-card/75 p-4 sm:p-5">
    <header className="flex items-center gap-3">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold tabular-nums text-primary-foreground">
        {step}
      </span>

      <div className="min-w-0">
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
    </header>

    {children}
  </section>
);

export const FieldShell = ({
  label,
  htmlFor,
  error,
  hint,
  className,
  children,
}: FieldShellProps) => (
  <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
    {label && <Label htmlFor={htmlFor}>{label}</Label>}

    {children}

    {error ? (
      <p className="text-xs text-destructive" role="alert">
        {error}
      </p>
    ) : (
      hint && <p className="text-xs text-muted-foreground">{hint}</p>
    )}
  </div>
);

const TimeInput = ({ id, value, onChange, onBlur, invalid }: TimeInputProps) => (
  <Input
    id={id}
    inputMode="numeric"
    autoComplete="off"
    placeholder="HH:MM"
    maxLength={5}
    value={value}
    onChange={(event) => onChange(formatTime24(event.target.value))}
    onBlur={onBlur}
    aria-invalid={invalid}
    className={cn("tabular-nums", invalid && INVALID_CLASS)}
  />
);

export const DateField = ({
  id,
  label,
  value,
  error,
  onBlur,
  onChange,
  minDate = new Date(),
}: BaseFieldProps & { minDate?: Date }) => (
  <FieldShell label={label} htmlFor={id} error={error}>
    <DatePicker
      id={id}
      value={value}
      minDate={minDate}
      onChange={(date) => {
        onChange(date);
        onBlur();
      }}
      invalid={Boolean(error)}
    />
  </FieldShell>
);

export const TimeField = ({ id, label, value, error, onBlur, onChange }: BaseFieldProps) => (
  <FieldShell label={label} htmlFor={id} error={error}>
    <TimeInput id={id} value={value} onBlur={onBlur} onChange={onChange} invalid={Boolean(error)} />
  </FieldShell>
);

export const TextField = ({
  id,
  label,
  value,
  error,
  onBlur,
  onChange,
  className,
  ...props
}: TextFieldProps) => (
  <FieldShell label={label} htmlFor={id} error={error}>
    <Input
      {...props}
      id={id}
      name={id}
      value={value}
      onBlur={onBlur}
      onChange={(event) => onChange(event.target.value)}
      autoComplete="off"
      aria-invalid={Boolean(error)}
      className={cn(className, error && INVALID_CLASS)}
    />
  </FieldShell>
);

export const TextareaField = ({
  id,
  label,
  value,
  error,
  hint,
  onBlur,
  onChange,
  ...props
}: TextareaFieldProps) => (
  <FieldShell label={label} htmlFor={id} error={error} hint={hint}>
    <Textarea
      {...props}
      id={id}
      name={id}
      value={value}
      onBlur={onBlur}
      onChange={(event) => onChange(event.target.value)}
      aria-invalid={Boolean(error)}
      className={cn(error && INVALID_CLASS)}
    />
  </FieldShell>
);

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
      className="grid grid-cols-2 gap-1 rounded-lg border p-1 sm:grid-cols-4"
    >
      {OWNERSHIP_OPTIONS.map((option) => {
        const selected = value === option.value;

        return (
          <label
            key={option.value}
            className={cn(
              "flex min-h-9 cursor-pointer items-center justify-center font-semibold rounded-lg border px-3 py-1.5 text-center text-sm transition-colors",
              "has-focus-visible:ring-2 has-focus-visible:ring-ring",
              "has-disabled:cursor-not-allowed has-disabled:opacity-60",
              selected
                ? "border-border text-foreground bg-background/20"
                : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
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
            {option.label}
          </label>
        );
      })}
    </div>
  </FieldShell>
);

export const GoodsItemRows = ({ rows, onChange }: GoodsItemRowsProps) => {
  const update = (key: string, patch: Partial<ItemRow>) => {
    onChange(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  };

  const remove = (key: string) => {
    const next = rows.filter((row) => row.key !== key);
    onChange(next.length > 0 ? next : [newItemRow()]);
  };

  return (
    <div className="flex min-w-0 flex-col gap-2">
      {rows.map((row, index) => (
        <div
          key={row.key}
          className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(8rem,9rem)_auto]"
        >
          <Input
            value={row.item_name}
            onChange={(event) => update(row.key, { item_name: event.target.value })}
            placeholder="Nama barang"
            aria-label={`Nama barang ${index + 1}`}
            autoComplete="off"
            className="col-start-1 min-w-0"
          />

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="col-start-2 row-start-1 size-9 shrink-0 sm:col-start-3"
            onClick={() => remove(row.key)}
            aria-label={`Hapus barang ${index + 1}`}
          >
            <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
          </Button>

          <Input
            value={row.qty}
            onChange={(event) => update(row.key, { qty: event.target.value })}
            placeholder="Qty, mis. 2 pcs"
            aria-label={`Qty barang ${index + 1}`}
            autoComplete="off"
            maxLength={50}
            className="col-span-2 col-start-1 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-1"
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

const isAcceptedPhoto = (file: File) =>
  PHOTO_ACCEPT.split(",").includes(file.type) && file.size <= PHOTO_MAX_SIZE_MB * 1024 * 1024;

const PhotoPreview = ({ file, alt }: PhotoPreviewProps) => {
  const attachPreview = (node: HTMLImageElement | null) => {
    if (!node) return;

    const url = URL.createObjectURL(file);
    node.src = url;

    return () => URL.revokeObjectURL(url);
  };

  return (
    <img
      ref={attachPreview}
      alt={alt}
      draggable={false}
      className="size-full rounded-lg border object-cover select-none"
    />
  );
};

export const PhotoUploader = ({ files, onChange }: PhotoUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [photoFiles, setPhotoFiles] = useState<PhotoFile[]>(() =>
    files.map((file) => ({ id: crypto.randomUUID(), file })),
  );

  const isFull = files.length >= PHOTO_MAX_COUNT;

  const addFiles = (incoming: FileList) => {
    const all = Array.from(incoming);
    const accepted = all.filter(isAcceptedPhoto);
    const room = PHOTO_MAX_COUNT - files.length;
    const rejected = all.length - accepted.length;
    const overflow = Math.max(0, accepted.length - room);
    const added = accepted.slice(0, room).map((file) => ({
      id: crypto.randomUUID(),
      file,
    }));

    const next = [...photoFiles, ...added];

    setPhotoFiles(next);
    onChange(next.map((item) => item.file));

    const messages = [
      rejected > 0 &&
        `${rejected} berkas ditolak (hanya JPG, PNG, WebP maksimal ${PHOTO_MAX_SIZE_MB} MB).`,
      overflow > 0 && `${overflow} foto melebihi batas ${PHOTO_MAX_COUNT} foto.`,
    ].filter(Boolean);

    setNotice(messages.length > 0 ? messages.join(" ") : null);
  };

  const removeFile = (id: string) => {
    const next = photoFiles.filter((item) => item.id !== id);

    setPhotoFiles(next);
    onChange(next.map((item) => item.file));
  };

  return (
    <div className="flex flex-col gap-3">
      <Alert>
        <AlertDescription>
          Foto tidak dapat diubah setelah izin diajukan. Pastikan foto sudah benar.
        </AlertDescription>
      </Alert>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!isFull) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          if (!isFull) addFiles(event.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center gap-2 rounded-lg border border-dashed p-5 text-center transition-colors",
          isDragging && "border-primary bg-primary/5",
          isFull && "opacity-60",
        )}
      >
        <p className="text-sm">
          {isFull ? "Batas foto tercapai" : "Tarik foto ke sini atau pilih dari perangkat"}
        </p>

        <p className="text-xs text-muted-foreground">
          {files.length}/{PHOTO_MAX_COUNT} foto, JPG, PNG, atau WebP, maksimal {PHOTO_MAX_SIZE_MB}{" "}
          MB
        </p>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isFull}
          onClick={() => inputRef.current?.click()}
        >
          Pilih foto
        </Button>

        <input
          ref={inputRef}
          type="file"
          accept={PHOTO_ACCEPT}
          multiple
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            if (event.target.files) addFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      {notice && (
        <p className="text-xs text-destructive" role="alert">
          {notice}
        </p>
      )}

      {photoFiles.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {photoFiles.map(({ id, file }) => (
            <li key={id} className="relative aspect-square">
              <PhotoPreview file={file} alt={file.name} />

              <button
                type="button"
                aria-label={`Hapus foto ${file.name}`}
                onClick={() => removeFile(id)}
                className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-foreground text-xs leading-none text-background shadow"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
