import { HugeiconsIcon } from "@hugeicons/react";
import { Notification01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";

type NotificationButtonProps = {
  count?: number;
  onClick?: () => void;
};

export const NotificationButton = ({ count = 0, onClick }: NotificationButtonProps) => (
  <Button
    variant="ghost"
    size="icon-sm"
    className="relative"
    onClick={onClick}
    aria-label={count > 0 ? `Notifikasi, ${count} belum dibaca` : "Notifikasi"}
  >
    <HugeiconsIcon icon={Notification01Icon} strokeWidth={2} />
    {count > 0 && (
      <span className="absolute top-1 right-1 size-2 rounded-full bg-destructive ring-2 ring-background" />
    )}
  </Button>
);
