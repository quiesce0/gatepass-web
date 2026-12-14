import type { Transition, Variants } from "motion/react";

export type Side = "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";

export const loadMotionFeatures = () => import("./features").then((module) => module.default);

export const ease = [0.16, 1, 0.3, 1] as const;
export const easeIn = [0.7, 0, 0.84, 0] as const;

const T = {
  enter: 0.3,
  exit: 0.16,
  fadeIn: 0.14,
  fadeOut: 0.12,
  scale: 0.97,
  scaleOut: 0.98,
} as const;

export const enter: Transition = { duration: T.enter, ease };
export const exit: Transition = { duration: T.exit, ease: easeIn };

const shift = (side: Side = "bottom") => {
  switch (side) {
    case "top":
      return { x: 0, y: 4 };
    case "left":
    case "inline-start":
      return { x: 4, y: 0 };
    case "right":
    case "inline-end":
      return { x: -4, y: 0 };
    default:
      return { x: 0, y: -4 };
  }
};

const reveal = {
  clipPath: { duration: T.enter + 0.02, ease },
  scale: { duration: T.enter, ease },
  x: { duration: T.enter, ease },
  y: { duration: T.enter, ease },
  opacity: { duration: T.fadeIn, ease: "easeOut" as const },
};

const conceal = {
  clipPath: { duration: T.exit, ease: easeIn },
  scale: { duration: T.exit, ease: easeIn },
  opacity: { duration: T.fadeOut, ease: "linear" as const },
};

export const themeOverlay: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: [0, 0.65, 0.65, 0],
    transition: {
      duration: 0.32,
      times: [0, 0.2, 0.55, 1],
      ease: [0.33, 1, 0.68, 1],
    },
  },
};

const checkboxIn: Transition = {
  opacity: {
    duration: T.fadeIn,
    ease: "easeOut",
  },
  scale: {
    duration: 0.2,
    ease,
  },
};

const checkboxOut: Transition = {
  opacity: {
    duration: 0.1,
    ease: "easeIn",
  },
  scale: {
    duration: 0.12,
    ease: easeIn,
  },
};

export const checkboxIndicator: Variants = {
  unchecked: {
    opacity: 0,
    scale: 0.65,
    transition: checkboxOut,
  },
  checked: {
    opacity: 1,
    scale: 1,
    transition: checkboxIn,
  },
};

export const checkboxTap = {
  scale: 0.92,
  transition: { duration: 0.1, ease },
} as const;

const dropdownIn: Transition = {
  opacity: {
    duration: 0.24,
    delay: 0.025,
    ease: "easeOut",
  },
  y: {
    duration: 0.38,
    ease,
  },
  x: {
    duration: 0.38,
    ease,
  },
  scale: {
    duration: 0.38,
    ease,
  },
};

const dropdownOut: Transition = {
  opacity: {
    duration: 0.14,
    ease: "easeIn",
  },
  y: {
    duration: 0.18,
    ease: easeIn,
  },
  x: {
    duration: 0.18,
    ease: easeIn,
  },
  scale: {
    duration: 0.18,
    ease: easeIn,
  },
};

export const dropdown: Variants = {
  hidden: (side: Side) => ({
    opacity: 0,
    scale: 0.97,
    ...shift(side),
  }),

  visible: {
    opacity: 1,
    scale: 1,
    x: 0,
    y: 0,
    transition: dropdownIn,
  },

  exit: (side: Side) => ({
    opacity: 0,
    scale: 0.98,
    ...shift(side),
    transition: dropdownOut,
  }),
};

const selectIn: Transition = {
  opacity: {
    duration: 0.2,
    delay: 0.02,
    ease: "easeOut",
  },
  y: {
    duration: 0.28,
    ease,
  },
  x: {
    duration: 0.28,
    ease,
  },
  scale: {
    duration: 0.28,
    ease,
  },
};

const selectOut: Transition = {
  opacity: {
    duration: 0.12,
    ease: "easeIn",
  },
  y: {
    duration: 0.14,
    ease: easeIn,
  },
  x: {
    duration: 0.14,
    ease: easeIn,
  },
  scale: {
    duration: 0.14,
    ease: easeIn,
  },
};

export const select: Variants = {
  hidden: (side: Side) => ({
    opacity: 0,
    scale: 0.98,
    ...shift(side),
  }),

  visible: {
    opacity: 1,
    scale: 1,
    x: 0,
    y: 0,
    transition: selectIn,
  },

  exit: (side: Side) => ({
    opacity: 0,
    scale: 0.98,
    ...shift(side),
    transition: selectOut,
  }),
};

const dialogIn: Transition = {
  opacity: {
    duration: 0.24,
    delay: 0.025,
    ease: "easeOut",
  },
  y: {
    duration: 0.38,
    ease,
  },
  scale: {
    duration: 0.38,
    ease,
  },
};

const dialogOut: Transition = {
  opacity: {
    duration: 0.14,
    ease: "easeIn",
  },
  y: {
    duration: 0.18,
    ease: easeIn,
  },
  scale: {
    duration: 0.18,
    ease: easeIn,
  },
};

export const dialog: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
    scale: 0.97,
  },

  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: dialogIn,
  },

  exit: {
    opacity: 0,
    y: 4,
    scale: 0.98,
    transition: dialogOut,
  },
};

export const backdrop: Variants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,
    transition: {
      duration: 0.24,
      ease: "easeOut",
    },
  },

  exit: {
    opacity: 0,
    transition: {
      duration: 0.16,
      ease: "easeIn",
    },
  },
};

export const fade: Variants = backdrop;

export const scaleFade: Variants = {
  hidden: { opacity: 0, scale: T.scale },
  visible: { opacity: 1, scale: 1, transition: enter },
  exit: { opacity: 0, scale: T.scaleOut, transition: exit },
};

const sheetIn: Transition = {
  duration: T.enter,
  ease,
};

const sheetOut: Transition = {
  duration: T.exit,
  ease: easeIn,
};

const makeSlide = (
  hidden: { x: string } | { y: string },
  shown: { x: number } | { y: number },
): Variants => ({
  hidden,
  visible: {
    ...shown,
    transition: sheetIn,
  },
  exit: {
    ...hidden,
    transition: sheetOut,
  },
});

export const slide = {
  right: makeSlide({ x: "100%" }, { x: 0 }),
  left: makeSlide({ x: "-100%" }, { x: 0 }),
  top: makeSlide({ y: "-100%" }, { y: 0 }),
  bottom: makeSlide({ y: "100%" }, { y: 0 }),
} satisfies Record<string, Variants>;

export const popupFade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.16, ease: "easeOut" } },
  exit: { opacity: 0, transition: { duration: 0.12, ease: "linear" } },
};

export const tooltip: Variants = {
  hidden: (side: Side) => ({
    opacity: 0,
    scale: T.scale,
    ...shift(side),
  }),
  visible: {
    opacity: 1,
    scale: 1,
    x: 0,
    y: 0,
    transition: reveal,
  },
  exit: {
    opacity: 0,
    scale: T.scaleOut,
    transition: conceal,
  },
};

export const toast: Variants = {
  hidden: { opacity: 0, y: -6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      opacity: { duration: 0.28, delay: 0.05, ease: "easeOut" },
      y: { duration: 0.45, delay: 0.03, ease },
    },
  },
};

export type SidebarMotionState = "expanded" | "icon" | "offcanvas";

export type SidebarMotionCustom = {
  side: "left" | "right";
  padded: boolean;
};

export const sidebarTransition: Transition = { duration: 0.3, ease };

const sidebarIconWidth = (padded: boolean) =>
  padded ? "calc(var(--sidebar-width-icon) + 1rem + 2px)" : "var(--sidebar-width-icon)";

export const sidebarGap: Variants = {
  expanded: {
    width: "var(--sidebar-width)",
  },
  icon: ({ padded }: SidebarMotionCustom) => ({
    width: sidebarIconWidth(padded),
  }),
  offcanvas: {
    width: 0,
  },
};

export const sidebarContainer: Variants = {
  expanded: {
    x: 0,
    width: "var(--sidebar-width)",
  },
  icon: ({ padded }: SidebarMotionCustom) => ({
    x: 0,
    width: sidebarIconWidth(padded),
  }),
  offcanvas: ({ side }: SidebarMotionCustom) => ({
    x: side === "right" ? "100%" : "-100%",
    width: "var(--sidebar-width)",
  }),
};

export const loadingBarContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.15, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.25, delay: 0.15, ease: easeIn },
  },
};

export const loadingBarProgress: Transition = {
  duration: 0.3,
  ease,
};
