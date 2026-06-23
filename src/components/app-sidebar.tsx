import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, Users, CalendarCheck, Banknote, UtensilsCrossed,
  Mountain, Wallet, FileBarChart, Pickaxe, LogOut, Building2,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/lib/auth";
import type { Role } from "@/lib/mock-data";

const ALL: Role[] = ["director", "manager", "accountant"];
const nav: { to: string; label: string; icon: typeof LayoutDashboard; roles: Role[] }[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ALL },
  { to: "/mines", label: "Mines", icon: Building2, roles: ["director"] },
  { to: "/employees", label: "Employees", icon: Users, roles: ALL },
  { to: "/attendance", label: "Attendance", icon: CalendarCheck, roles: ALL },
  { to: "/loans", label: "Loans", icon: Banknote, roles: ALL },
  { to: "/canteen", label: "Canteen", icon: UtensilsCrossed, roles: ALL },
  { to: "/production", label: "Production", icon: Mountain, roles: ALL },
  { to: "/payroll", label: "Payroll", icon: Wallet, roles: ALL },
  { to: "/reports", label: "Reports", icon: FileBarChart, roles: ALL },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const { user, logout } = useAuth();
  if (!user) return null;

  const items = nav.filter((n) => n.roles.includes(user.role));

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <Link to="/dashboard" className="flex items-center gap-2 px-2 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md gradient-amber shrink-0">
            <Pickaxe className="h-5 w-5 text-primary" />
          </div>
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="font-display text-base font-semibold tracking-tight text-sidebar-foreground">MineOps</span>
              <span className="text-[10px] uppercase tracking-widest text-sidebar-foreground/60">Operations Suite</span>
            </div>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active = pathname === item.to || pathname.startsWith(item.to + "/");
                return (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton asChild isActive={active} tooltip={item.label}>
                      <Link to={item.to}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sidebar-accent text-sidebar-accent-foreground font-semibold shrink-0">
            {user.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="truncate text-sm font-medium text-sidebar-foreground">{user.name}</div>
              <div className="truncate text-xs capitalize text-sidebar-foreground/60">{user.role}</div>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={logout}
              className="rounded-md p-1.5 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
