import { Link, useRouterState } from "@tanstack/react-router";
import { Radar, FlaskConical, ShieldAlert, BarChart3, Activity } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const items = [
  { title: "Command", url: "/", icon: Radar },
  { title: "AI Simulator", url: "/simulator", icon: FlaskConical },
  { title: "Incidents", url: "/incidents", icon: ShieldAlert },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
];

export function AppSidebar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (url: string) => (url === "/" ? path === "/" : path.startsWith(url));

  return (
    <Sidebar collapsible="icon" className="border-r border-[var(--glass-border)]">
      <SidebarHeader className="border-b border-[var(--glass-border)] bg-transparent">
        <Link to="/" className="flex items-center gap-2 px-2 py-3">
          <div className="relative grid h-9 w-9 place-items-center rounded-md bg-primary/10 neon-cyan">
            <Activity className="h-5 w-5 text-primary text-glow-cyan" />
            <span className="absolute inset-0 rounded-md animate-pulse-soft bg-primary/5" />
          </div>
          <div className="font-display leading-tight group-data-[collapsible=icon]:hidden">
            <div className="text-base font-bold tracking-tight text-foreground text-glow-cyan">
              JUST<span className="text-primary">JAM</span>
            </div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Traffic OPS · v1.0
            </div>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent className="bg-transparent">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            Modules
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive(item.url)}
                    className="data-[active=true]:bg-primary/10 data-[active=true]:text-primary data-[active=true]:shadow-[inset_2px_0_0_var(--cyber-cyan)] hover:bg-primary/5"
                  >
                    <Link to={item.url} className="flex items-center gap-3">
                      <item.icon className="h-4 w-4" />
                      <span className="font-display text-[13px] tracking-wide">
                        {item.title}
                      </span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-[var(--glass-border)] bg-transparent">
        <div className="px-2 py-2 group-data-[collapsible=icon]:hidden">
          <div className="flex items-center gap-2 text-[11px] font-display text-muted-foreground">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--severity-low)] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--severity-low)]" />
            </span>
            ALL SYSTEMS NOMINAL
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
