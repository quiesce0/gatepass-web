import { Copy01Icon, EyeClosedIcon, EyeIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export const TemporaryPassword = ({ password }: { password: string }) => {
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(true);

  const handleCopy = async () => {
    if (!navigator.clipboard) return;

    await navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center justify-between gap-2 rounded-md border bg-muted/40 p-2 transition-colors hover:bg-muted/60">
      <button
        type="button"
        onClick={handleCopy}
        title="Klik untuk menyalin password"
        className="min-w-0 flex-1 text-left focus-visible:outline-none"
      >
        <code className="select-all break-all font-mono text-sm tracking-wide">
          {revealed ? password : "•".repeat(password.length)}
        </code>
      </button>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => setRevealed((prev) => !prev)}
          className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
          aria-label={revealed ? "Sembunyikan password" : "Tampilkan password"}
        >
          <HugeiconsIcon icon={revealed ? EyeIcon : EyeClosedIcon} size={16} strokeWidth={2} />
        </button>

        <Button type="button" variant="outline" size="sm" onClick={handleCopy} className="gap-1.5">
          <HugeiconsIcon
            icon={copied ? Tick02Icon : Copy01Icon}
            size={16}
            strokeWidth={2}
            className={copied ? "text-success" : ""}
          />
          <span>{copied ? "Tersalin" : "Salin"}</span>
        </Button>
      </div>
    </div>
  );
};
