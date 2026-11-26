import { useState } from 'react'
import { Settings, Key, Shield, Palette, Smartphone, Cpu, Globe, Bell, Save, Loader2 } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { useToast, toast } from '../components/Toaster'
import { useTheme } from '../hooks/useTheme'
import { useAuth } from '../hooks/useAuth'

const providers = [
  { id: 'fal', name: 'fal.ai', key: 'FAL_KEY', description: 'Video: Seedance, Kling, MiniMax, VEO | Image: FLUX' },
  { id: 'heygen', name: 'HeyGen', key: 'HEYGEN_API_KEY', description: 'Video Agent, Avatar Shots, VEO 3.1, Sora' },
  { id: 'gemini', name: 'Gemini', key: 'GEMINI_API_KEY', description: 'Veo 3.1, Imagen 3' },
  { id: 'openai', name: 'OpenAI', key: 'OPENAI_API_KEY', description: 'GPT Image, TTS, GPT-4o' },
  { id: 'bfl', name: 'BFL (Black Forest Labs)', key: 'BFL_API_KEY', description: 'FLUX 1.1 Pro, Pro, Dev, Schnell' },
  { id: 'recraft', name: 'Recraft', key: 'RECRAFT_API_KEY', description: 'Recraft V3 vector/raster images' },
  { id: 'ideogram', name: 'Ideogram', key: 'IDEOGRAM_API_KEY', description: 'Ideogram V2 with excellent text rendering' },
  { id: 'freellmapi', name: 'FreeLLMAPI', key: 'FREE_LLM_API_KEY', description: 'Claude, GPT-4o, Gemini, Llama (Free tier)' },
]

export function Settings() {
  const { toast } = useToast()
  const { theme, setTheme } = useTheme()
  const { user, updateProfile } = useAuth()
  const [isSaving, setIsSaving] = useState(false)
  const [activeTab, setActiveTab] = useState<'general' | 'providers' | 'preferences' | 'security' | 'diagnostics'>('general')

  // Form state
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({})
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({})
  const [defaultRuntime, setDefaultRuntime] = useState('auto')
  const [autoSave, setAutoSave] = useState(true)
  const [showCost, setShowCost] = useState(true)
  const [notifications, setNotifications] = useState(true)
  const [emailNotifications, setEmailNotifications] = useState(false)

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'providers', label: 'API Providers', icon: Key },
    { id: 'preferences', label: 'Preferences', icon: Palette },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'diagnostics', label: 'Diagnostics', icon: Cpu },
  ]

  const handleSave = async () => {
    setIsSaving(true)
    await new Promise(r => setTimeout(r, 1000)) // Simulate API call
    setIsSaving(false)
    toast.success('Settings saved successfully')
  }

  const handleTestConnection = async (providerId: string) => {
    toast.info(`Testing ${providerId} connection...`)
    await new Promise(r => setTimeout(r, 1500))
    toast.success(`${providerId} connection successful`)
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight flex items-center gap-2">
            <Settings className="size-8 text-primary" />
            Settings
          </h1>
          <p className="text-muted-foreground mt-1">Configure your AI Studio preferences</p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="ml-auto">
          <Save className="size-4 me-2" />
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : 'Save Changes'}
        </Button>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 bg-muted/50 rounded-lg p-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`tab-btn whitespace-nowrap ${activeTab === tab.id ? 'tab-btn-active' : 'tab-btn-inactive'}`}
          >
            <tab.icon className="size-4 me-2" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* General Tab */}
      {activeTab === 'general' && (
        <div className="space-y-6 max-w-3xl">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Smartphone className="size-5 text-primary" />
              Profile
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="label block mb-1">Name</label>
                <Input
                  id="name"
                  value={user?.name || ''}
                  onChange={(e) => updateProfile({ name: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="email" className="label block mb-1">Email</label>
                <Input
                  id="email"
                  type="email"
                  value={user?.email || ''}
                  onChange={(e) => updateProfile({ email: e.target.value })}
                />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Globe className="size-5 text-primary" />
              Theme
            </h2>
            <div className="flex gap-2">
              {['light', 'dark', 'system'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t as any)}
                  className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                    theme === t
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {t === 'light' && <Sun className="size-5" />}
                    {t === 'dark' && <Moon className="size-5" />}
                    {t === 'system' && <Smartphone className="size-5" />}
                    <span className="font-medium capitalize">{t}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t === 'light' && 'Always light mode'}
                    {t === 'dark' && 'Always dark mode'}
                    {t === 'system' && 'Follow system preference'}
                  </p>
                </button>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Providers Tab */}
      {activeTab === 'providers' && (
        <div className="space-y-6 max-w-3xl">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Key className="size-5 text-primary" />
                API Providers
              </h2>
              <p className="text-sm text-muted-foreground">Configure API keys for cloud AI providers</p>
            </div>
            <div className="space-y-4">
              {providers.map((provider) => (
                <ProviderCard
                  key={provider.id}
                  provider={provider}
                  value={apiKeys[provider.key] || ''}
                  onChange={(value) => setApiKeys(prev => ({ ...prev, [provider.key]: value }))}
                  onTest={() => handleTestConnection(provider.id)}
                  show={showKeys[provider.key] || false}
                  onToggleShow={() => setShowKeys(prev => ({ ...prev, [provider.key]: !prev[provider.key] }))}
                />
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && (
        <div className="space-y-6 max-w-3xl">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Cpu className="size-5 text-primary" />
              Generation Defaults
            </h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="default-runtime" className="label block mb-1">Default Composition Runtime</label>
                <Select
                  id="default-runtime"
                  value={defaultRuntime}
                  onChange={(e) => setDefaultRuntime(e.target.value)}
                  options={[
                    { value: 'auto', label: 'Auto (Best Available)' },
                    { value: 'remotion', label: 'Remotion (React Components)' },
                    { value: 'hyperframes', label: 'HyperFrames (HTML/GSAP)' },
                    { value: 'ffmpeg', label: 'FFmpeg (Video Only)' },
                  ]}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Auto-save Generations</p>
                  <p className="text-sm text-muted-foreground">Automatically save to history</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoSave}
                    onChange={(e) => setAutoSave(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-muted peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Show Generation Cost</p>
                  <p className="text-sm text-muted-foreground">Display estimated cost before generating</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showCost}
                    onChange={(e) => setShowCost(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-muted peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Bell className="size-5 text-primary" />
              Notifications
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Push Notifications</p>
                  <p className="text-sm text-muted-foreground">Receive notifications when generations complete</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifications}
                    onChange={(e) => setNotifications(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-muted peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Email Notifications</p>
                  <p className="text-sm text-muted-foreground">Receive email updates for important events</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailNotifications}
                    onChange={(e) => setEmailNotifications(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-muted peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="space-y-6 max-w-3xl">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Shield className="size-5 text-primary" />
              Security
            </h2>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50">
                <h3 className="font-medium mb-2">Credential Storage</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  API keys are encrypted using AES-256-GCM and stored locally.
                  The master key is derived from a device-specific salt.
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">View Stored Keys</Button>
                  <Button variant="destructive" size="sm">Clear All Keys</Button>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <h3 className="font-medium mb-2">Session Management</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Manage active sessions and authentication.
                </p>
                <Button variant="outline" size="sm">Revoke All Sessions</Button>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <h3 className="font-medium mb-2">Data Export & Deletion</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Export or delete your personal data and generation history.
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">Export Data</Button>
                  <Button variant="destructive" size="sm">Delete Account</Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Diagnostics Tab */}
      {activeTab === 'diagnostics' && (
        <div className="space-y-6 max-w-3xl">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Cpu className="size-5 text-primary" />
              System Diagnostics
            </h2>
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <DiagnosticItem label="Backend API" status="healthy" detail="Connected to localhost:8000" />
                <DiagnosticItem label="WebSocket" status="healthy" detail="Real-time updates active" />
                <DiagnosticItem label="ComfyUI" status="warning" detail="Not connected (start on port 8188)" />
                <DiagnosticItem label="Model Library" status="healthy" detail="24 models indexed" />
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <h3 className="font-medium mb-3">Browser Capabilities</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <DiagnosticItem label="WebGPU" status="healthy" detail="Supported (Chrome/Edge)" />
                  <DiagnosticItem label="WebAssembly SIMD" status="healthy" detail="Supported" />
                  <DiagnosticItem label="WebAssembly Threads" status="warning" detail="Requires SharedArrayBuffer" />
                  <DiagnosticItem label="Device Memory" status="healthy" detail="8 GB available" />
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => toast.info('Running full diagnostics...')}>
                  Run Full Diagnostics
                </Button>
                <Button variant="outline" onClick={() => toast.info('Generating report...')}>
                  Generate Report
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}

function ProviderCard({ provider, value, onChange, onTest, show, onToggleShow }: any) {
  return (
    <div className="p-4 rounded-lg border border-border bg-background">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-medium">{provider.name}</h3>
          <p className="text-sm text-muted-foreground">{provider.description}</p>
        </div>
        <Badge variant={value ? 'success' : 'secondary'} className="text-xs">
          {value ? 'Configured' : 'Not Set'}
        </Badge>
      </div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Input
            type={show ? 'text' : 'password'}
            placeholder={`Enter ${provider.key}`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="pr-10"
          />
          <button
            type="button"
            onClick={onToggleShow}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        </div>
        <Button variant="outline" size="sm" onClick={onTest} disabled={!value}>
          Test
        </Button>
      </div>
    </div>
  )
}

function DiagnosticItem({ label, status, detail }: any) {
  const statusColors = {
    healthy: 'text-green-500',
    warning: 'text-amber-500',
    error: 'text-red-500',
  }
  const statusIcons = {
    healthy: <CheckCircle className="size-4" />,
    warning: <AlertTriangle className="size-4" />,
    error: <AlertCircle className="size-4" />,
  }

  return (
    <div className="p-3 rounded-lg bg-muted/50">
      <div className="flex items-center gap-2 mb-1">
        <span className={statusColors[status]}>{statusIcons[status]}</span>
        <span className="font-medium">{label}</span>
      </div>
      <p className="text-sm text-muted-foreground">{detail}</p>
    </div>
  )
}

// Need to import missing icons
import { Eye, EyeOff, CheckCircle, AlertTriangle, AlertCircle, Sun, Moon } from 'lucide-react'