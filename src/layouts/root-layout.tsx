import { Outlet } from "@tanstack/react-router";
import { LazyMotion, MotionConfig } from "motion/react";
import { ThemeProvider, useTheme } from "@teispace/next-themes/client";
import { Grainient } from "@/components/background/grainient";
import { LoadingBar } from "@/components/shared/loading-bar";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { loadMotionFeatures } from "@/lib/motion";

const LIGHT_COLORS = ["#0f190c", "#3f6635", "#b3cfad", "#e9f4e6", "#f8fcee"];
const DARK_COLORS = ["#050a04", "#0f190c", "#1d3317", "#2b4a22", "#0a1208"];

const ThemedBackground = () => {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <Grainient
        colors={isDark ? DARK_COLORS : LIGHT_COLORS}
        angle={180}
        flow={0.8}
        silk={0.4}
        grainAmount={0}
        speed={3}
        grainSize={0.5}
        grainAnimated={false}
        interactive={false}
        clickSwirl={false}
        lightMode={!isDark}
      />
    </div>
  );
};

export const RootLayout = () => {
  return (
    <ThemeProvider attribute="class" disableTransitionOnChange>
      <MotionConfig reducedMotion="user">
        <LazyMotion features={loadMotionFeatures}>
          <TooltipProvider>
            <LoadingBar />
            <div className="relative isolate min-h-svh">
              <ThemedBackground />
              <main className="relative z-10 flex min-h-svh flex-col">
                <Outlet />
              </main>
            </div>

            <Toaster />
          </TooltipProvider>
        </LazyMotion>
      </MotionConfig>
    </ThemeProvider>
  );
};
