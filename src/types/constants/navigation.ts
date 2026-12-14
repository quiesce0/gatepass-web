import type { RoleCode } from "@/features/master/users/types";
import type { IconSvgElement } from "@hugeicons/react";
import type { LinkProps } from "@tanstack/react-router";

export interface NavItem {
  label: string;
  to: NonNullable<LinkProps["to"]>;
  icon: IconSvgElement;
  roles: RoleCode[];
  approver?: boolean;
  exact?: boolean;
}

export interface NavGroup {
  label?: string;
  items: NavItem[];
}
