import { useSyncExternalStore } from "react";

const breakpoints = {
  xs: 480,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

type Breakpoint = keyof typeof breakpoints;

interface MediaQueryStore {
  subscribe: (onStoreChange: () => void) => () => void;
  getSnapshot: () => boolean;
  getServerSnapshot: () => boolean;
}

const storeCache = new Map<string, MediaQueryStore>();

const getMediaQueryStore = (query: string): MediaQueryStore => {
  const cached = storeCache.get(query);
  if (cached) return cached;

  let mediaQuery: MediaQueryList | null = null;

  const getMediaQuery = () => {
    if (typeof window === "undefined") return null;
    if (!mediaQuery) {
      mediaQuery = window.matchMedia(query);
    }
    return mediaQuery;
  };

  const store: MediaQueryStore = {
    subscribe: (onStoreChange) => {
      const mql = getMediaQuery();
      if (!mql) return () => {};

      mql.addEventListener("change", onStoreChange);
      return () => mql.removeEventListener("change", onStoreChange);
    },
    getSnapshot: () => getMediaQuery()?.matches ?? false,
    getServerSnapshot: () => false,
  };

  storeCache.set(query, store);
  return store;
};

export const useBreakpoint = (breakpoint: Breakpoint): boolean => {
  const query = `(min-width: ${breakpoints[breakpoint]}px)`;
  const store = getMediaQueryStore(query);

  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
};
