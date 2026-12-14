import { getRouteApi, Link, useRouterState } from "@tanstack/react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { APP_LOGO, APP_NAME } from "@/constants/app";
import { SIDEBAR_NAV_GROUPS } from "@/constants/navigation";
import type { NavItem, NavGroup } from "@/types/constants/navigation";
import { canAccess, matchesNavItem } from "@/lib/utils/access";
import { UserMenu } from "./user-menu";

const routeApi = getRouteApi("/_authenticated");

export const AppSidebar = () => {
  const { user } = routeApi.useRouteContext();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const visibleGroups = SIDEBAR_NAV_GROUPS.reduce<NavGroup[]>((groups, group) => {
    const items = user ? group.items.filter((item) => canAccess(user, item)) : [];

    if (items.length > 0) {
      groups.push({ ...group, items });
    }

    return groups;
  }, []);

  const isActive = (item: NavItem) => matchesNavItem(pathname, item);

  return (
    <Sidebar collapsible="offcanvas" variant="sidebar">
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="default" render={<Link to="/" />} className="gap-3">
              <img
                src={APP_LOGO}
                alt=""
                draggable={false}
                className="h-7 w-auto max-w-32 shrink-0 select-none object-contain object-left"
              />
              <span aria-hidden="true" className="h-5 w-px shrink-0 bg-sidebar-border" />
              <span className="truncate font-semibold text-sm tracking-tight">{APP_NAME}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {visibleGroups.map((group, index) => (
          <SidebarGroup key={group.label ?? `group-${index}`}>
            {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton
                      render={<Link to={item.to as never} />}
                      isActive={isActive(item)}
                    >
                      <HugeiconsIcon icon={item.icon} strokeWidth={2} />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <UserMenu />
      </SidebarFooter>
    </Sidebar>
  );
};
