import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { PHOTO_ACCEPT, PHOTO_MAX_COUNT, PHOTO_MAX_SIZE_MB } from "../constants";

type PhotoUploaderProps = {
  files: File[];
  onChange: (files: File[]) => void;
};

export const PhotoUploader = ({ files, onChange }: PhotoUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const previews = useMemo(
    () => files.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [files],
  );

  useEffect(() => () => previews.forEach((preview) => URL.revokeObjectURL(preview.url)), [previews]);

  const isFull = files.length >= PHOTO_MAX_COUNT;

  const addFiles = (incoming: FileList | File[]) => {
    const accepted: File[] = [];
    let rejected = 0;

    for (const file of Array.from(incoming)) {
      const validType = PHOTO_ACCEPT.split(",").includes(file.type);
      const validSize = file.size <= PHOTO_MAX_SIZE_MB * 1024 * 1024;

      if (validType && validSize) accepted.push(file);
      else rejected += 1;
    }

    const room = PHOTO_MAX_COUNT - files.length;
    const overflow = Math.max(0, accepted.length - room);

    onChange([...files, ...accepted.slice(0, room)]);

    const messages = [
      rejected > 0 && `${rejected} berkas ditolak (hanya JPG, PNG, WebP maksimal ${PHOTO_MAX_SIZE_MB} MB).`,
      overflow > 0 && `${overflow} foto melebihi batas ${PHOTO_MAX_COUNT} foto.`,
    ].filter(Boolean);

    setNotice(messages.length > 0 ? messages.join(" ") : null);
  };

  return (
    <div className="flex flex-col gap-3">
      <Alert>
        <AlertDescription>
          Foto tidak dapat diubah setelah izin diajukan. Pastikan foto sudah benar.
        </AlertDescription>
      </Alert>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isFull) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!isFull) addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center gap-2 rounded-xl border border-dashed p-5 text-center transition-colors",
          dragging && "border-primary bg-primary/5",
          isFull && "opacity-60",
        )}
      >
        <p className="text-sm">
          {isFull ? "Batas foto tercapai" : "Tarik foto ke sini atau pilih dari perangkat"}
        </p>
        <p className="text-xs text-muted-foreground">
          {files.length}/{PHOTO_MAX_COUNT} foto, JPG, PNG, atau WebP, maksimal {PHOTO_MAX_SIZE_MB} MB
        </p>

        <Button type="button" variant="outline" size="sm" disabled={isFull} onClick={() => inputRef.current?.click()}>
          Pilih foto
        </Button>

        <input
          ref={inputRef}
          type="file"
          accept={PHOTO_ACCEPT}
          multiple
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {notice && (
        <p className="text-xs text-destructive" role="alert">
          {notice}
        </p>
      )}

      {previews.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {previews.map(({ file, url }, index) => (
            <li key={`${file.name}-${file.lastModified}-${index}`} className="relative aspect-square">
              <img
                src={url}
                alt={`Foto ${index + 1}: ${file.name}`}
                className="size-full rounded-lg border object-cover"
              />

              <button
                type="button"
                aria-label={`Hapus foto ${index + 1}`}
                onClick={() => onChange(files.filter((_, i) => i !== index))}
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
