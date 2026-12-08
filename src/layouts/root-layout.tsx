import { Outlet } from "@tanstack/react-router";
import { LazyMotion, MotionConfig } from "motion/react";
import { Grainient } from "@/components/background/grainient";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { loadMotionFeatures } from "@/lib/motion";

export const RootLayout = () => {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures}>
        <TooltipProvider>
          <div className="relative isolate min-h-svh">
            <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
              <Grainient
                colors={["#1c1917", "#451a03", "#c89167", "#fff1e1", "#ffffeb"]}
                angle={180}
                flow={0.8}
                silk={0.4}
                grainAmount={0}
                speed={3}
                grainSize={0.5}
                grainAnimated={false}
                interactive={false}
                clickSwirl={false}
                lightMode
              />
            </div>
            <main className="relative z-10 flex min-h-svh flex-col">
              <Outlet />
            </main>
          </div>

          <Toaster />
        </TooltipProvider>
      </LazyMotion>
    </MotionConfig>
  );
};
