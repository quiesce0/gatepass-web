export function withThemeTransition(callback: () => void) {
  if (
    typeof document !== "undefined" &&
    "startViewTransition" in document &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.startViewTransition(callback);
  } else {
    callback();
  }
}
