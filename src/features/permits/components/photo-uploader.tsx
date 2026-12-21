import { cn } from "cn";
import { useRef, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PHOTO_ACCEPT, PHOTO_MAX_COUNT, PHOTO_MAX_SIZE_MB } from "../constants";

type PhotoUploaderProps = {
  files: File[];
  onChange: (files: File[]) => void;
};

const isAcceptedPhoto = (file: File) =>
  PHOTO_ACCEPT.split(",").includes(file.type) && file.size <= PHOTO_MAX_SIZE_MB * 1024 * 1024;

const PhotoPreview = ({ file, alt }: { file: File; alt: string }) => {
  const attachPreview = (node: HTMLImageElement) => {
    const url = URL.createObjectURL(file);

    node.src = url;

    return () => URL.revokeObjectURL(url);
  };

  return <img ref={attachPreview} alt={alt} className="size-full rounded-lg border object-cover" />;
};

export const PhotoUploader = ({ files, onChange }: PhotoUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const isFull = files.length >= PHOTO_MAX_COUNT;

  const addFiles = (incoming: FileList) => {
    const all = Array.from(incoming);
    const accepted = all.filter(isAcceptedPhoto);
    const room = PHOTO_MAX_COUNT - files.length;
    const rejected = all.length - accepted.length;
    const overflow = Math.max(0, accepted.length - room);

    onChange([...files, ...accepted.slice(0, room)]);

    const messages = [
      rejected > 0 &&
        `${rejected} berkas ditolak (hanya JPG, PNG, WebP maksimal ${PHOTO_MAX_SIZE_MB} MB).`,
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
          if (!isFull) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!isFull) addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center gap-2 rounded-xl border border-dashed p-5 text-center transition-colors",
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

      {files.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.lastModified}-${index}`}
              className="relative aspect-square"
            >
              <PhotoPreview file={file} alt={`Foto ${index + 1}: ${file.name}`} />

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
