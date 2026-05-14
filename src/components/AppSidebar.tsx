import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, FilePlus2, ListChecks, Map, Bell, Siren,
  Wind, Landmark, Folder, Shield, LogOut, UserCircle
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, useSidebar,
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
  const { user, logout } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const items = user?.role === "AUTHORITY" ? authorityItems : citizenItems;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-primary via-primary to-blue-400 shadow-[0_0_15px_rgba(37,99,235,0.4)] border border-white/10 shrink-0">
            <Shield className="h-5 w-5 text-white drop-shadow-sm" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-bold leading-tight text-white">Urban Sentinel</span>
              <span className="text-xs text-white/50">
                {user?.role === "AUTHORITY" ? "Authority Portal" : "Citizen Portal"}
              </span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-4">
        <SidebarGroup>
          <SidebarGroupLabel className="text-white/30 px-4 mb-2">Menu</SidebarGroupLabel>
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
                          "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-all duration-200",
                          active
                            ? "bg-primary text-white font-semibold shadow-[0_0_15px_rgba(37,99,235,0.3)]"
                            : "text-white/70 hover:text-white hover:bg-white/5",
                        )}
                      >
                        <item.icon className={cn("h-4 w-4 shrink-0", active ? "text-white" : "text-white/50 group-hover:text-white")} />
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

      <SidebarFooter className="p-4 border-t border-white/10">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className={cn("flex items-center gap-3 px-2 py-2 mb-2", collapsed && "justify-center px-0")}>
              <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0 border border-primary/30">
                <UserCircle className="h-5 w-5" />
              </div>
              {!collapsed && (
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-semibold text-white truncate">{user?.full_name ?? "User"}</span>
                  <span className="text-[10px] text-white/40 uppercase tracking-wider">{user?.role}</span>
                </div>
              )}
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton 
              onClick={() => logout()}
              className="text-white/60 hover:text-white hover:bg-destructive/20 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              {!collapsed && <span>Logout</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};
