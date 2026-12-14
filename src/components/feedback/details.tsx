import { cn } from "cn";
import { useEffect, useState } from "react";
import type { ErrorDetailsProps } from "@/types/components/error";

export const ErrorDetails = ({ error, className }: ErrorDetailsProps) => {
  const [copied, setCopied] = useState(false);
  const { name, message } = error instanceof Error ? error : new Error(String(error));

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${name}: ${message}`);
      setCopied(true);
    } catch (copyError) {
      console.error("Gagal menyalin detail error:", copyError);
    }
  };

  return (
    <div className="w-full overflow-hidden rounded-lg border bg-background/60 text-left backdrop-blur-xs transform-gpu">
      <div className="flex items-center justify-between border-b px-3 py-2 text-xs font-medium">
        <span className="text-destructive">{name}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="rounded border bg-background px-2 py-0.5 font-sans text-xxs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre
        className={cn(
          "max-h-36 overflow-auto px-3 py-2.5 font-mono text-xs leading-relaxed wrap-break-word whitespace-pre-wrap text-muted-foreground",
          className,
        )}
      >
        {message}
      </pre>
    </div>
  );
};
