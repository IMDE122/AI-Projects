import { useQuery } from '@tanstack/react-query'
import { LayoutDashboard, Image, Video, Music, Database, Smartphone, Cpu, TrendingUp, Target, Zap, CheckCircle } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useToast } from '../components/Toaster'
import { useConnection } from '../hooks/useConnection'
import { useModelLibrary } from '../hooks/useModelLibrary'

const stats = [
  { name: 'Models Available', value: '0', icon: Database, color: 'text-primary' },
  { name: 'Local Models', value: '0', icon: Smartphone, color: 'text-green-500' },
  { name: 'Cloud Providers', value: '0', icon: Cpu, color: 'text-blue-500' },
  { name: 'Active Jobs', value: '0', icon: Target, color: 'text-amber-500' },
]

const quickActions = [
  { name: 'Generate Image', href: '/generate/image', icon: Image, description: 'Create images from text', color: 'bg-primary/10 text-primary' },
  { name: 'Generate Video', href: '/generate/video', icon: Video, description: 'Create videos from text', color: 'bg-purple-500/10 text-purple-500' },
  { name: 'Generate Audio', href: '/generate/audio', icon: Music, description: 'Text-to-speech & music', color: 'bg-green-500/10 text-green-500' },
  { name: 'Browse Models', href: '/models', icon: Database, description: 'Explore model library', color: 'bg-blue-500/10 text-blue-500' },
]

const capabilities = [
  { name: 'Browser WebGPU', icon: Zap, check: false, description: 'Hardware-accelerated inference' },
  { name: 'WebAssembly SIMD', icon: Cpu, check: false, description: 'CPU fallback inference' },
  { name: 'Android Runtime', icon: Smartphone, check: false, description: 'Native llama.cpp/ONNX bridge' },
  { name: 'Local Services', icon: Cpu, check: false, description: 'Ollama, LM Studio, ComfyUI' },
  { name: 'ComfyUI Connected', icon: Cpu, check: false, description: 'Workflow execution engine' },
  { name: 'Cloud Providers', icon: Globe, check: false, description: 'fal.ai, HeyGen, Gemini, etc.' },
]

export function Dashboard() {
  const { toast } = useToast()
  const { browserCapabilities, androidConnected, localhostServices, status } = useConnection()
  const { models, stats: modelStats } = useModelLibrary()

  // Update capabilities based on actual detection
  const detectedCapabilities = [
    { ...capabilities[0], check: browserCapabilities.webgpu },
    { ...capabilities[1], check: browserCapabilities.wasmSimd },
    { ...capabilities[2], check: androidConnected },
    { ...capabilities[3], check: Object.values(localhostServices).some(s => s.available) },
    { ...capabilities[4], check: localhostServices.comfyui?.available },
    { ...capabilities[5], check: true }, // Cloud always available if configured
  ]

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-in">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your AI Studio environment</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${status === 'connected' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
            {status === 'connected' ? 'System Online' : 'System Offline'}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <Card key={stat.name} className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.name}</p>
                <p className="text-3xl font-bold text-foreground">{modelStats[stat.name.toLowerCase().replace(' ', '_')] || '0'}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.color} bg-opacity-10`}>
                <stat.icon className="size-6" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <a
              key={action.name}
              href={action.href}
              className="card-hover p-5 group"
            >
              <div className={`p-3 rounded-xl ${action.color} mb-3`}>
                <action.icon className="size-6" />
              </div>
              <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">{action.name}</h3>
              <p className="text-sm text-muted-foreground mt-1">{action.description}</p>
            </a>
          ))}
        </div>
      </div>

      {/* Capabilities Status */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Execution Capabilities</h2>
          <Button variant="outline" size="sm" onClick={() => toast.info('Run diagnostics for detailed analysis')}>
            Run Diagnostics
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {detectedCapabilities.map((cap) => (
            <Card key={cap.name} className="p-4">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${cap.check ? 'bg-green-500/10' : 'bg-muted'}`}>
                  <cap.icon className={`size-5 ${cap.check ? 'text-green-500' : 'text-muted-foreground'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-foreground">{cap.name}</h3>
                    {cap.check && <CheckCircle className="size-4 text-green-500" />}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{cap.description}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Recent Activity</h2>
        <Card className="p-4">
          <div className="text-center py-8">
            <LayoutDashboard className="size-12 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-muted-foreground">No recent generations</p>
            <p className="text-sm text-muted-foreground mt-1">Start creating to see activity here</p>
            <div className="mt-4 flex justify-center gap-2">
              <Button asChild>
                <a href="/generate/image">Generate Image</a>
              </Button>
              <Button variant="outline" asChild>
                <a href="/generate/video">Generate Video</a>
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}