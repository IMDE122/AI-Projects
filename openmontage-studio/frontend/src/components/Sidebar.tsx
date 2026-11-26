import { NavLink } from 'react-router-dom'
import { useMemo } from 'react'
import {
  LayoutDashboard,
  MessageSquare,
  Image,
  Video,
  Music,
  Database,
  Smartphone,
  Cpu,
  ListTodo,
  History,
  FolderOpen,
  Plug,
  Activity,
  Settings,
  ChevronRight,
} from 'lucide-react'

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  MessageSquare,
  Image,
  Video,
  Music,
  Database,
  Smartphone,
  Cpu,
  ListTodo,
  History,
  FolderOpen,
  Plug,
  Activity,
  Settings,
}

interface SidebarProps {
  navigation: Array<{ name: string; href: string; icon: string }>
}

export function Sidebar({ navigation }: SidebarProps) {
  const navItems = useMemo(() => navigation.map(item => ({
    ...item,
    Icon: iconMap[item.icon] || LayoutDashboard,
  })), [navigation])

  return (
    <div className="flex flex-col h-full bg-card border-r border-border">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-4 border-b border-border">
        <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
          <ChevronRight className="size-5 text-primary-foreground" />
        </div>
        <span className="text-xl font-semibold tracking-tight text-foreground">
          IMDE AI Studio
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
              ${isActive
                ? 'bg-primary/10 text-primary border-l-2 border-primary'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }
            `}
            title={item.name}
          >
            <item.Icon className="size-5 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>IMDE AI Studio v1.0</span>
          <span className="font-mono">Beta</span>
        </div>
      </div>
    </div>
  )
}