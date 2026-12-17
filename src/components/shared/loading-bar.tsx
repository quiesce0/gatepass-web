import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useLoadingStates } from "@/hooks/use-loading-states";
import { loadingBarContainer, loadingBarProgress } from "@/lib/motion";

export const LoadingBar = () => {
  const { isRouterLoading } = useLoadingStates();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let showTimeout: ReturnType<typeof setTimeout> | undefined;
    let interval: ReturnType<typeof setInterval> | undefined;

    if (isRouterLoading) {
      showTimeout = setTimeout(() => {
        setVisible(true);
        setProgress(15);
      }, 150);

      interval = setInterval(() => {
        setProgress((p) => (p >= 90 ? p : p + Math.random() * 10));
      }, 300);
    } else {
      setVisible(false);
    }

    return () => {
      clearTimeout(showTimeout);
      clearInterval(interval);
    };
  }, [isRouterLoading]);

  const displayProgress = isRouterLoading ? progress : 100;

  return (
    <AnimatePresence onExitComplete={() => setProgress(0)}>
      {visible && (
        <m.div
          role="progressbar"
          aria-valuenow={Math.round(displayProgress)}
          aria-valuemin={0}
          aria-valuemax={100}
          variants={loadingBarContainer}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed top-0 right-0 left-0 h-0.5 bg-transparent pointer-events-none z-101"
        >
          <m.div
            className="h-full w-full origin-left rounded-r-full bg-linear-to-r from-primary via-ring to-accent-foreground shadow-[0_0_8px_color-mix(in_oklch,var(--ring)_35%,transparent)]"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: displayProgress / 100 }}
            transition={loadingBarProgress}
          />
        </m.div>
      )}
    </AnimatePresence>
  );
};
