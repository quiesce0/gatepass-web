import type { IconSvgElement } from "@hugeicons/react";

export interface NavChild {
  label: string;
  to: string;
}

export interface NavItem extends NavChild {
  icon: IconSvgElement;
  children?: readonly NavChild[];
}

export interface NavGroup {
  id: string;
  label: string;
  items: readonly NavItem[];
}
