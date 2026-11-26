import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { MobileNav } from './MobileNav'
import { useTheme } from '../hooks/useTheme'
import { Menu, X, Sun, Moon, Monitor } from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: 'LayoutDashboard' },
  { name: 'AI Chat', href: '/chat', icon: 'MessageSquare' },
  { name: 'Generate Image', href: '/generate/image', icon: 'Image' },
  { name: 'Generate Video', href: '/generate/video', icon: 'Video' },
  { name: 'Generate Audio', href: '/generate/audio', icon: 'Music' },
  { name: 'Model Library', href: '/models', icon: 'Database' },
  { name: 'Local AI', href: '/local-ai', icon: 'Smartphone' },
  { name: 'ComfyUI', href: '/comfyui', icon: 'Cpu' },
  { name: 'Job Queue', href: '/jobs', icon: 'ListTodo' },
  { name: 'History', href: '/history', icon: 'History' },
  { name: 'Assets', href: '/assets', icon: 'FolderOpen' },
  { name: 'Providers', href: '/providers', icon: 'Plug' },
  { name: 'Diagnostics', href: '/diagnostics', icon: 'Activity' },
  { name: 'Settings', href: '/settings', icon: 'Settings' },
]

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const location = useLocation()
  const { resolvedTheme, toggleTheme } = useTheme()

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024)
      if (window.innerWidth >= 1024) {
        setSidebarOpen(false)
      }
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Close sidebar on navigation on mobile
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false)
    }
  }, [location, isMobile])

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile sidebar overlay */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static z-50 h-full w-64 bg-card border-r border-border transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isMobile
            ? sidebarOpen
              ? 'translate-x-0'
              : '-translate-x-full'
            : 'translate-x-0'
        }`}
        aria-label="Main navigation"
      >
        <Sidebar navigation={navigation} />
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-0">
        {/* Header */}
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          isMobile={isMobile}
          sidebarOpen={sidebarOpen}
        />

        {/* Page content */}
        <main
          className="flex-1 overflow-y-auto"
          id="main-content"
          role="main"
        >
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom navigation */}
      {isMobile && (
        <MobileNav navigation={navigation} />
      )}
    </div>
  )
}