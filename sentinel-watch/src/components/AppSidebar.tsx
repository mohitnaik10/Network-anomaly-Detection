import {
  LayoutDashboard, Upload, Play, Radio, Clock, Bell, FileBarChart, Settings, Brain, Puzzle
} from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from '@/components/ui/sidebar';

const mainNav = [
  { title: 'Dashboard', url: '/', icon: LayoutDashboard },
  { title: 'Upload Analysis', url: '/upload', icon: Upload },
  { title: 'Demo Mode', url: '/demo', icon: Play },
  { title: 'Live Monitoring', url: '/live', icon: Radio },
];

const analyzeNav = [
  { title: 'History', url: '/history', icon: Clock },
  { title: 'Alerts', url: '/alerts', icon: Bell },
  { title: 'Reports', url: '/reports', icon: FileBarChart },
];

const systemNav = [
  { title: 'Settings', url: '/settings', icon: Settings },
  { title: 'Model Info', url: '/model', icon: Brain },
  { title: 'Future Integrations', url: '/integrations', icon: Puzzle },
];

function NavGroup({ label, items }: { label: string; items: typeof mainNav }) {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-xs uppercase tracking-wider">{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map(item => (
            <SidebarMenuItem key={item.url}>
              <SidebarMenuButton asChild>
                <NavLink to={item.url} end={item.url === '/'} className="hover:bg-accent/50 transition-colors" activeClassName="bg-primary/10 text-primary font-medium">
                  <item.icon className="mr-2 h-4 w-4 shrink-0" />
                  {!collapsed && <span>{item.title}</span>}
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon" className="border-r border-border/50">
      <SidebarContent className="pt-2">
        <NavGroup label="Monitor" items={mainNav} />
        <NavGroup label="Analyze" items={analyzeNav} />
        <NavGroup label="System" items={systemNav} />
      </SidebarContent>
    </Sidebar>
  );
}
