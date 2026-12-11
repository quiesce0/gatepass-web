import { type NavItem, SIDEBAR_NAV_GROUPS } from "@/constants/navigation";
import type { RoleCode } from "@/features/master/users/types";

const NAV_ITEMS = SIDEBAR_NAV_GROUPS.flatMap((group) => group.items).sort(
  (a, b) => b.to.length - a.to.length,
);

export class ForbiddenAccessError extends Error {
  override name = "ForbiddenAccessError";
}

export const matchesNavItem = (pathname: string, item: NavItem) => {
  const path = pathname.replace(/\/+$/, "") || "/";
  return path === item.to || (!item.exact && path.startsWith(`${item.to}/`));
};

export const requireAccess = (user: { role?: { code: RoleCode } | null }, pathname: string) => {
  const item = NAV_ITEMS.find((navItem) => matchesNavItem(pathname, navItem));
  const role = user.role?.code ?? "employee";

  if (item && !item.roles.includes(role)) {
    throw new ForbiddenAccessError(`Tidak ada akses ke ${pathname}`);
  }
};
