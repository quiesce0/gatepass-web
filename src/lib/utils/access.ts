import { SIDEBAR_NAV_GROUPS } from "@/constants/navigation";
import type { User } from "@/features/master/users/types";
import type { NavItem } from "@/types/constants/navigation";

type AccessUser = Pick<User, "roles" | "is_approver">;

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

export const canAccess = (user: AccessUser, item: NavItem) =>
  (item.approver === true && user.is_approver === true) ||
  user.roles.some((role) => item.roles.includes(role.code));

export const requireAccess = (user: AccessUser, pathname: string) => {
  const item = NAV_ITEMS.find((navItem) => matchesNavItem(pathname, navItem));

  if (item && !canAccess(user, item)) {
    throw new ForbiddenAccessError(`Tidak ada akses ke ${pathname}`);
  }
};
