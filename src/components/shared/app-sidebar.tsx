import { Link, useRouterState } from "@tanstack/react-router";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Home01Icon, UserIcon } from "@hugeicons/core-free-icons";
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
import { APP_LOGO } from "@/constants/app";
import { SidebarProfileMenu } from "./sidebar-profile-menu";

type NavItem = {
  label: string;
  to: "/" | "/permit" | "/dashboard";
  icon: IconSvgElement;
};

const mainItems: NavItem[] = [
  { label: "Beranda", to: "/", icon: Home01Icon },
  { label: "Dashboard", to: "/dashboard", icon: UserIcon },
];

export const AppSidebar = () => {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const isActive = (to: NavItem["to"]) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  const renderItem = (item: NavItem) => (
    <SidebarMenuItem key={item.to}>
      <SidebarMenuButton render={<Link to={item.to} />} isActive={isActive(item.to)}>
        <HugeiconsIcon icon={item.icon} strokeWidth={2} />
        <span>{item.label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );

  return (
    <Sidebar collapsible="offcanvas" variant="sidebar">
      <SidebarHeader>
        <div className="px-2 pt-2">
          <img
            src={APP_LOGO}
            alt="Foodex Logo"
            draggable={false}
            className="w-auto h-10 shrink-0 select-none object-contain"
          />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{mainItems.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarProfileMenu />
      </SidebarFooter>
    </Sidebar>
  );
};
