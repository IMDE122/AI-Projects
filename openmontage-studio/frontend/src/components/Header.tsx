import { useState, useRef, useEffect } from 'react'
import { Settings, Sun, Moon, Monitor, Wifi, WifiOff, AlertCircle, CheckCircle, Bell, BellOff, ChevronDown, LogOut, User, Key, Cpu, Smartphone, Globe, Zap } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { useAuth } from '../hooks/useAuth'
import { useConnection } from '../hooks/useConnection'

interface HeaderProps {
  onMenuClick: () => void
  isMobile: boolean
  sidebarOpen: boolean
}

export function Header({ onMenuClick, isMobile, sidebarOpen }: HeaderProps) {
  const { theme, resolvedTheme, toggleTheme } = useTheme()
  const { user, logout } = useAuth()
  const { status, androidConnected, localhostServices, browserCapabilities } = useConnection()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showConnectionDetails, setShowConnectionDetails] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const connectionRef = useRef<HTMLDivElement>(null)

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false)
      }
      if (connectionRef.current && !connectionRef.current.contains(event.target as Node)) {
        setShowConnectionDetails(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const themeIcons = {
    light: <Sun className="size-5" />,
    dark: <Moon className="size-5" />,
    system: <Monitor className="size-5" />,
  }

  const themeLabels = {
    light: 'Light',
    dark: 'Dark',
    system: 'System',
  }

  return (
    <header className="sticky top-0 z-40 glass border-b border-border safe-top">
      <div className="flex h-16 items-center justify-between px-4 lg:px-6">
        {/* Left side - Mobile menu button */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={onMenuClick}
            className="btn-ghost size-10"
            aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={sidebarOpen}
          >
            <Menu className="size-5" />
          </button>
        </div>

        {/* Center - Page title (optional) */}
        <div className="hidden lg:flex lg:items-center lg:justify-center lg:flex-1">
          <h1 className="text-lg font-semibold text-foreground">
            IMDE AI Studio
          </h1>
        </div>

        {/* Right side - Status, Theme, User */}
        <div className="flex items-center gap-2">
          {/* Connection Status */}
          <div
            ref={connectionRef}
            className="relative"
          >
            <button
              onClick={() => setShowConnectionDetails(!showConnectionDetails)}
              className="btn-ghost px-3 py-1.5 gap-2 hidden sm:flex items-center"
              aria-label="Connection status"
              aria-expanded={showConnectionDetails}
            >
              <span
                className={`size-2 rounded-full ${
                  status === 'connected' ? 'bg-green-500' :
                  status === 'connecting' ? 'bg-amber-500 animate-pulse' :
                  'bg-red-500'
                }`}
              />
              <span className="text-xs font-medium text-muted-foreground hidden md:inline">
                {status === 'connected' ? 'Connected' : status === 'connecting' ? 'Connecting...' : 'Disconnected'}
              </span>
              <ChevronDown className="size-4" />
            </button>

            {showConnectionDetails && (
              <div className="absolute right-0 top-full mt-2 w-72 card p-3 shadow-lg border border-border animate-in z-50">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Backend API</span>
                    <span className={`flex items-center gap-1 ${status === 'connected' ? 'text-green-500' : 'text-red-500'}`}>
                      {status === 'connected' ? <CheckCircle className="size-3" /> : <AlertCircle className="size-3" />}
                      {status === 'connected' ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Android Runtime</span>
                    <span className={`flex items-center gap-1 ${androidConnected ? 'text-green-500' : 'text-muted-foreground'}`}>
                      {androidConnected ? <Smartphone className="size-3" /> : <Smartphone className="size-3" />}
                      {androidConnected ? 'Connected' : 'Not connected'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Local Services</span>
                    <span className="text-muted-foreground">
                      {Object.values(localhostServices).filter(Boolean).length} active
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Browser WebGPU</span>
                    <span className={`flex items-center gap-1 ${browserCapabilities.webgpu ? 'text-green-500' : 'text-muted-foreground'}`}>
                      {browserCapabilities.webgpu ? <Zap className="size-3" /> : <Zap className="size-3" />}
                      {browserCapabilities.webgpu ? 'Supported' : 'Not supported'}
                    </span>
                  </div>
                  <button className="btn-outline w-full text-xs mt-2" onClick={() => setShowConnectionDetails(false)}>
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="btn-ghost size-10 relative"
            aria-label={`Current theme: ${themeLabels[theme]}. Click to cycle.`}
            aria-pressed={theme === 'dark'}
            title={`Theme: ${themeLabels[theme]}`}
          >
            {themeIcons[theme]}
            <span className="sr-only">{themeLabels[theme]}</span>
          </button>

          {/* User Menu */}
          <div ref={userMenuRef} className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="btn-ghost size-10 relative"
              aria-label="User menu"
              aria-expanded={showUserMenu}
            >
              <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="size-5 text-primary" />
              </div>
              <ChevronDown className="size-4 hidden sm:block" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-56 card p-2 shadow-lg border border-border animate-in z-50">
                <div className="px-3 py-2 border-b border-border">
                  <p className="text-sm font-medium text-foreground">{user?.name || 'Guest User'}</p>
                  <p className="text-xs text-muted-foreground">{user?.email || 'guest@imde.ai'}</p>
                </div>
                <NavLink
                  to="/settings"
                  className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg"
                  onClick={() => setShowUserMenu(false)}
                >
                  <Settings className="size-4" />
                  Settings
                </NavLink>
                <NavLink
                  to="/providers"
                  className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg"
                  onClick={() => setShowUserMenu(false)}
                >
                  <Key className="size-4" />
                  API Providers
                </NavLink>
                <NavLink
                  to="/diagnostics"
                  className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg"
                  onClick={() => setShowUserMenu(false)}
                >
                  <Cpu className="size-4" />
                  Diagnostics
                </NavLink>
                <hr className="my-2 border-border" />
                <button
                  onClick={() => { logout(); setShowUserMenu(false); }}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-lg"
                >
                  <LogOut className="size-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}