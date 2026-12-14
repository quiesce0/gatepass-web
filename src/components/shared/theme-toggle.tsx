import { useTheme } from "@teispace/next-themes/client";
import { HugeiconsIcon } from "@hugeicons/react";
import { Moon02Icon, Sun02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { withThemeTransition } from "@/lib/utils/theme-transition";

export const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={() =>
        withThemeTransition(() => {
          setTheme(isDark ? "light" : "dark");
        })
      }
      aria-label={isDark ? "Ganti ke tema terang" : "Ganti ke tema gelap"}
    >
      <HugeiconsIcon icon={isDark ? Moon02Icon : Sun02Icon} strokeWidth={2} />
    </Button>
  );
};
