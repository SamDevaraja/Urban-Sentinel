import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, FilePlus2, ListChecks, Map, Bell, Siren,
  Wind, Landmark, Folder, Shield,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const citizenItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Report Issue", url: "/report", icon: FilePlus2 },
  { title: "My Reports", url: "/my-reports", icon: ListChecks },
  { title: "City Map", url: "/map", icon: Map },
  { title: "Notifications", url: "/notifications", icon: Bell },
  { title: "Alerts", url: "/alerts", icon: Siren },
  { title: "Environment", url: "/environment", icon: Wind },
  { title: "Schemes", url: "/schemes", icon: Landmark },
];

const authorityItems = [
  { title: "Dashboard", url: "/authority", icon: LayoutDashboard },
  { title: "All Issues", url: "/authority/issues", icon: Folder },
  { title: "City Map", url: "/authority/map", icon: Map },
  { title: "Notifications", url: "/authority/notifications", icon: Bell },
  { title: "Alerts", url: "/authority/alerts", icon: Siren },
  { title: "Environment", url: "/authority/environment", icon: Wind },
  { title: "Schemes", url: "/authority/schemes", icon: Landmark },
];

export const AppSidebar = () => {
  const { user } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const items = user?.role === "AUTHORITY" ? authorityItems : citizenItems;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary shadow-card shrink-0">
            <Shield className="h-5 w-5 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-bold leading-tight">Urban Sentinel</span>
              <span className="text-xs text-muted-foreground">
                {user?.role === "AUTHORITY" ? "Authority Portal" : "Citizen Portal"}
              </span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active =
                  location.pathname === item.url ||
                  (item.url !== "/" && item.url !== "/authority" && location.pathname.startsWith(item.url));
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={active}>
                      <NavLink
                        to={item.url}
                        end={item.url === "/dashboard" || item.url === "/authority"}
                        className={cn(
                          "flex items-center gap-2 rounded-md px-2 py-2 text-sm",
                          active
                            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                            : "hover:bg-sidebar-accent/50",
                        )}
                      >
                        <item.icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};
