import { useEffect, useRef, useState, type DragEvent } from "react";
import { Cancel01Icon, Image01Icon, Upload01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PHOTO_ACCEPT, PHOTO_MAX_COUNT, PHOTO_MAX_SIZE_MB } from "../constants";
import type { PhotoPreviewProps, PhotoUploaderProps } from "../types";

const ACCEPTED_TYPES = PHOTO_ACCEPT.split(",");
const MAX_FILE_SIZE = PHOTO_MAX_SIZE_MB * 1024 * 1024;

const PhotoPreview = ({ file, alt = file.name, contain = false }: PhotoPreviewProps) => {
  const [src, setSrc] = useState("");

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setSrc(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  if (!src) return null;

  return (
    <img
      src={src}
      alt={alt}
      className={cn("size-full", contain ? "object-contain" : "object-cover")}
    />
  );
};

export const PhotoUploader = ({ files, onChange, disabled = false }: PhotoUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const remainingCount = PHOTO_MAX_COUNT - files.length;

  const openPreview = (file: File) => {
    setSelectedPhoto(file);
    setIsPreviewOpen(true);
  };

  const addFiles = (incomingFiles: File[]) => {
    if (disabled || incomingFiles.length === 0) return;

    const validFiles: File[] = [];
    const errors: string[] = [];

    for (const file of incomingFiles) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        errors.push(`"${file.name}" tidak didukung (gunakan JPG, PNG, atau WEBP).`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        errors.push(`"${file.name}" melebihi batas ukuran ${PHOTO_MAX_SIZE_MB} MB.`);
        continue;
      }

      validFiles.push(file);
    }

    const availableCount = Math.max(0, remainingCount);
    const acceptedFiles = validFiles.slice(0, availableCount);

    if (validFiles.length > availableCount) {
      errors.push(`Batas maksimal adalah ${PHOTO_MAX_COUNT} foto.`);
    }

    if (acceptedFiles.length > 0) {
      onChange([...files, ...acceptedFiles]);
    }

    setError(errors.join(" "));

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const removeFile = (fileToRemove: File) => {
    if (disabled) return;

    onChange(files.filter((file) => file !== fileToRemove));

    if (selectedPhoto === fileToRemove) {
      setIsPreviewOpen(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    if (!disabled) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();

    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const openFilePicker = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  return (
    <div className="space-y-3">
      {remainingCount > 0 && (
        <>
          <div
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-label="Unggah foto barang"
            aria-disabled={disabled}
            onClick={openFilePicker}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openFilePicker();
              }
            }}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={cn(
              "flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition-colors",
              "focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              isDragging
                ? "border-primary bg-primary/5"
                : "border-muted-foreground/50 hover:border-muted-foreground/75 hover:bg-muted/30",
              disabled && "pointer-events-none cursor-not-allowed opacity-50",
            )}
          >
            <div className="flex size-10 items-center justify-center rounded-full bg-foreground/10 text-muted-foreground">
              {" "}
              <HugeiconsIcon icon={Upload01Icon} size={20} />
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium">Pilih atau seret foto ke sini</p>
              <p className="text-xs text-muted-foreground">
                JPG, PNG, atau WEBP · Maks. {PHOTO_MAX_COUNT} foto (masing-masing{" "}
                {PHOTO_MAX_SIZE_MB} MB)
              </p>
            </div>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept={PHOTO_ACCEPT}
            multiple
            disabled={disabled}
            className="hidden"
            onChange={(e) => addFiles(Array.from(e.target.files ?? []))}
          />
        </>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {files.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Foto terpilih</p>
            <p className="text-xs text-muted-foreground tabular-nums">
              {files.length} dari {PHOTO_MAX_COUNT} foto
            </p>
          </div>

          <div className="grid grid-cols-[repeat(auto-fill,minmax(4.75rem,5.25rem))] gap-3 pt-1.75 pr-1.75">
            {files.map((file, index) => (
              <div
                key={`${file.name}-${file.lastModified}-${index}`}
                className="group relative aspect-square rounded-lg border bg-muted"
              >
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => openPreview(file)}
                  aria-label={`Lihat pratinjau ${file.name}`}
                  className="absolute inset-0 z-0 cursor-zoom-in overflow-hidden rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                >
                  <PhotoPreview file={file} />

                  <span className="absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/35" />

                  <span className="absolute inset-0 hidden items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100 [@media(hover:hover)]:flex">
                    <span className="flex size-7 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm">
                      <HugeiconsIcon icon={Image01Icon} size={14} strokeWidth={1.75} />
                    </span>
                  </span>
                </button>

                {!disabled && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(file);
                    }}
                    aria-label={`Hapus ${file.name}`}
                    className={cn(
                      "absolute -right-2 -top-2 z-10 size-6 rounded-full border border-border bg-background text-muted-foreground shadow-sm transition-all duration-200",
                      "hover:border-destructive/50 hover:bg-destructive hover:text-destructive-foreground active:scale-95",
                      "opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100",
                    )}
                  >
                    <HugeiconsIcon icon={Cancel01Icon} size={12} strokeWidth={1.75} />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent
          className="max-w-3xl"
          onAnimationEnd={() => {
            if (!isPreviewOpen) {
              setSelectedPhoto(null);
            }
          }}
        >
          <DialogHeader>
            <DialogTitle>Pratinjau foto</DialogTitle>
            <DialogDescription>{selectedPhoto?.name}</DialogDescription>
          </DialogHeader>

          {selectedPhoto && (
            <div className="flex max-h-[65vh] min-h-48 items-center justify-center overflow-hidden rounded-lg bg-muted">
              <PhotoPreview file={selectedPhoto} contain />
            </div>
          )}

          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Tutup</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
