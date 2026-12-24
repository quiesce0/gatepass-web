export const DASHBOARD_KEYS = {
  all: ["dashboard"] as const,
};

/** Data aktivitas keluar-masuk berubah sepanjang hari, jadi dimuat ulang berkala. */
export const DASHBOARD_REFETCH_MS = 60_000;
