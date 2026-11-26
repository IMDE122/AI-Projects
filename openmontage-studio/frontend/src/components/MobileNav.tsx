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

interface MobileNavProps {
  navigation: Array<{ name: string; href: string; icon: string }>
}

export function MobileNav({ navigation }: MobileNavProps) {
  const navItems = useMemo(() => navigation.map(item => ({
    ...item,
    Icon: iconMap[item.icon] || LayoutDashboard,
  })), [navigation])

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border safe-bottom lg:hidden"
      aria-label="Mobile navigation"
    >
      <div className="grid grid-cols-4 gap-1 px-2 py-2">
        {navItems.slice(0, 4).map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            className={({ isActive }) => `
              flex flex-col items-center gap-1 px-2 py-2 rounded-lg text-xs font-medium transition-all
              ${isActive
                ? 'text-primary'
                : 'text-muted-foreground'
              }
            `}
            aria-label={item.name}
          >
            <item.Icon className="size-5" aria-hidden="true" />
            <span className="truncate text-center">{item.name}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}