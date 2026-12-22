import { useEffect, useRef } from "react";
import { Outlet } from "@tanstack/react-router";
import { AnimatePresence, LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import { ThemeProvider, useTheme } from "@teispace/next-themes/client";
import { Grainient } from "@/components/background/grainient";
import { LoadingBar } from "@/components/shared/loading-bar";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { isLowEndDevice } from "@/lib/utils/device";
import { loadMotionFeatures, themeOverlay } from "@/lib/motion";

const LIGHT_COLORS = ["#0f190c", "#3f6635", "#b3cfad", "#e9f4e6", "#f8fcee"];
const DARK_COLORS = ["#050a04", "#0f190c", "#1d3317", "#2b4a22", "#0a1208"];

const ThemeTransition = () => {
  const { resolvedTheme } = useTheme();
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
  }, []);

  if (!isMounted.current || !resolvedTheme) return null;

  const isDark = resolvedTheme === "dark";

  return (
    <AnimatePresence mode="sync">
      <m.div
        key={resolvedTheme}
        variants={themeOverlay}
        initial="initial"
        animate="animate"
        aria-hidden
        style={{
          backgroundColor: isDark ? "#050a04" : "#f8fcee",
          mixBlendMode: isDark ? "multiply" : "screen",
        }}
        className="pointer-events-none fixed inset-0 z-50 will-change-[opacity]"
      />
    </AnimatePresence>
  );
};

const ThemedBackground = () => {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const isLowEnd = isLowEndDevice();
  console.log(isLowEnd);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transform-gpu"
    >
      <Grainient
        colors={isDark ? DARK_COLORS : LIGHT_COLORS}
        angle={180}
        flow={isLowEnd ? 0.4 : 0.8}
        silk={isLowEnd ? 0 : 0.4}
        grainAmount={0}
        speed={isLowEnd ? 1 : 2}
        grainSize={0.5}
        grainAnimated={false}
        interactive={false}
        clickSwirl={false}
        lightMode={!isDark}
        dpr={isLowEnd ? 0.75 : 1}
      />
    </div>
  );
};

export const RootLayout = () => {
  return (
    <ThemeProvider attribute="class">
      <MotionConfig reducedMotion="user">
        <LazyMotion features={loadMotionFeatures} strict>
          <TooltipProvider>
            <ThemeTransition />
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
