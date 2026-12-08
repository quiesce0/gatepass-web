import { useIsFetching, useIsMutating } from "@tanstack/react-query";
import { useRouterState } from "@tanstack/react-router";

type RouterTransition = "idle" | "route" | "search";

export const useLoadingStates = () => {
  const transition = useRouterState({
    select: (state): RouterTransition => {
      if (!state.isLoading) return "idle";

      const resolved = state.resolvedLocation;
      if (!resolved) return "route";

      if (state.location.pathname !== resolved.pathname) return "route";

      return state.location.searchStr !== resolved.searchStr ? "search" : "idle";
    },
  });

  const isRouterLoading = transition === "route";
  const isSearchLoading = transition === "search";

  const isFetching = useIsFetching() > 0;
  const isMutating = useIsMutating() > 0;
  const isApiLoading = isFetching || isMutating;

  return {
    isRouterLoading,
    isSearchLoading,
    isApiLoading,
    isLoading: isRouterLoading || isSearchLoading || isApiLoading,
  };
};
