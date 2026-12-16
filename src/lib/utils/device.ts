let cachedIsLowEnd: boolean | null = null;

export const isLowEndDevice = (): boolean => {
  if (typeof window === "undefined") return false;
  if (cachedIsLowEnd !== null) return cachedIsLowEnd;

  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    ?.saveData;
  if (reducedMotion || saveData) {
    return (cachedIsLowEnd = true);
  }

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });

    if (!gl) return (cachedIsLowEnd = true);

    canvas.width = 1;
    canvas.height = 1;
  } catch {
    return (cachedIsLowEnd = true);
  }

  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const dpr = window.devicePixelRatio || 1;

  const isWeakHardware = cores <= 4 || memory <= 4;
  const isHeavyScreenOnMidHardware = dpr >= 2.5 && (cores <= 6 || memory <= 4);

  cachedIsLowEnd = isWeakHardware || isHeavyScreenOnMidHardware;
  return cachedIsLowEnd;
};
