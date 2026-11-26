import { useState, useMemo } from 'react'
import { Key, Cloud, CheckCircle, AlertCircle, Zap, RotateCcw, Settings, Shield, DollarSign, TrendingUp } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { useToast, toast } from '../components/Toaster'

const providers = [
  {
    id: 'fal',
    name: 'fal.ai',
    category: 'Video & Image',
    models: ['Seedance 2.0', 'Kling Pro', 'MiniMax', 'VEO 3.1', 'FLUX 1.1 Pro'],
    pricing: 'Per generation',
    costRange: '$0.10 - $1.50',
    features: ['Text-to-Video', 'Image-to-Video', 'Text-to-Image'],
    status: 'configured',
    url: 'https://fal.ai',
  },
  {
    id: 'heygen',
    name: 'HeyGen',
    category: 'Video',
    models: ['Video Agent', 'Avatar Shots', 'VEO 3.1', 'Sora'],
    pricing: 'Per minute',
    costRange: '$0.50/min',
    features: ['Avatar Video', 'Lip Sync', 'Talking Photo'],
    status: 'not_configured',
    url: 'https://heygen.com',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    category: 'Video & Image',
    models: ['Veo 3.1', 'Imagen 3', 'Gemini 1.5 Pro'],
    pricing: 'Per second/image',
    costRange: '$0.04 - $0.15/sec',
    features: ['Text-to-Video', 'Text-to-Image', 'Video Editing'],
    status: 'configured',
    url: 'https://ai.google.dev',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    category: 'Image & Audio',
    models: ['GPT Image', 'DALL-E 3', 'TTS-1', 'GPT-4o'],
    pricing: 'Per image/1K chars',
    costRange: '$0.015 - $0.08',
    features: ['Text-to-Image', 'Text-to-Speech', 'Chat'],
    status: 'not_configured',
    url: 'https://openai.com',
  },
  {
    id: 'bfl',
    name: 'BFL (Black Forest Labs)',
    category: 'Image',
    models: ['FLUX 1.1 Pro', 'FLUX Pro', 'FLUX Dev', 'FLUX Schnell'],
    pricing: 'Per image',
    costRange: '$0.01 - $0.055',
    features: ['Text-to-Image', 'High Quality'],
    status: 'configured',
    url: 'https://bfl.ml',
  },
  {
    id: 'recraft',
    name: 'Recraft',
    category: 'Image',
    models: ['Recraft V3'],
    pricing: 'Per image',
    costRange: '$0.04',
    features: ['Vector Art', 'Raster Images', 'Brand Assets'],
    status: 'not_configured',
    url: 'https://recraft.ai',
  },
  {
    id: 'ideogram',
    name: 'Ideogram',
    category: 'Image',
    models: ['Ideogram V2', 'Ideogram V2 Turbo'],
    pricing: 'Per image',
    costRange: '$0.04 - $0.08',
    features: ['Text Rendering', 'Typography', 'Design'],
    status: 'not_configured',
    url: 'https://ideogram.ai',
  },
  {
    id: 'freellmapi',
    name: 'FreeLLMAPI',
    category: 'Text',
    models: ['Claude 3.5 Sonnet', 'GPT-4o', 'Gemini Pro', 'Llama 3'],
    pricing: 'Free tier',
    costRange: 'Free',
    features: ['Chat', 'Code Generation', 'Analysis'],
    status: 'configured',
    url: 'https://freellmapi.com',
  },
]

export function ProviderManager() {
  const { toast } = useToast()
  const [filter, setFilter] = useState<'all' | 'configured' | 'not_configured'>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filteredProviders = useMemo(() => {
    return providers.filter(p => {
      if (filter === 'all') return true
      return p.status === filter
    })
  }, [filter])

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'configured':
        return { label: 'Configured', color: 'text-green-500', bg: 'bg-green-500/10', icon: CheckCircle }
      case 'not_configured':
        return { label: 'Not Configured', color: 'text-amber-500', bg: 'bg-amber-500/10', icon: AlertCircle }
      case 'error':
        return { label: 'Error', color: 'text-red-500', bg: 'bg-red-500/10', icon: AlertCircle }
      default:
        return { label: 'Unknown', color: 'text-muted-foreground', bg: 'bg-muted', icon: AlertCircle }
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight flex items-center gap-2">
            <Key className="size-8 text-primary" />
            Provider Manager
          </h1>
          <p className="text-muted-foreground mt-1">Manage cloud AI provider connections and API keys</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {providers.filter(p => p.status === 'configured').length} of {providers.length} configured
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 text-center">
          <p className="text-3xl font-bold text-green-500">{providers.filter(p => p.status === 'configured').length}</p>
          <p className="text-sm text-muted-foreground">Configured</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-3xl font-bold text-amber-500">{providers.filter(p => p.status === 'not_configured').length}</p>
          <p className="text-sm text-muted-foreground">Needs Setup</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-3xl font-bold text-blue-500">{new Set(providers.flatMap(p => p.features)).size}</p>
          <p className="text-sm text-muted-foreground">Capabilities</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-3xl font-bold text-primary">{providers.reduce((sum, p) => sum + p.models.length, 0)}</p>
          <p className="text-sm text-muted-foreground">Total Models</p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {['all', 'configured', 'not_configured'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1).replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Providers Grid */}
      <div className="space-y-4">
        {filteredProviders.map((provider) => (
          <ProviderCard
            key={provider.id}
            provider={provider}
            isExpanded={expandedId === provider.id}
            onToggle={() => setExpandedId(expandedId === provider.id ? null : provider.id)}
            onConfigure={() => toast.info('Configure in Settings > API Providers')}
            onTest={() => toast.info(`Testing ${provider.name}...`)}
            onVisit={() => window.open(provider.url, '_blank')}
          />
        ))}
      </div>

      {/* Capabilities Matrix */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">Capabilities Matrix</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-3 py-2 text-left font-medium">Provider</th>
                {Array.from(new Set(providers.flatMap(p => p.features))).map((feature) => (
                  <th key={feature} className="px-3 py-2 text-center font-medium">{feature}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {providers.map((provider) => (
                <tr key={provider.id} className="border-b border-border/50">
                  <td className="px-3 py-2 font-medium">{provider.name}</td>
                  {Array.from(new Set(providers.flatMap(p => p.features))).map((feature) => (
                    <td key={feature} className="px-3 py-2 text-center">
                      {provider.features.includes(feature) ? (
                        <CheckCircle className="size-4 text-green-500 mx-auto" />
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Cost Comparison */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <DollarSign className="size-5 text-primary" />
          Estimated Cost Comparison
        </h2>
        <div className="space-y-3">
          {[
            { task: 'Generate 5s Video (720p)', costs: { fal: '$0.75', heygen: '$1.50', gemini: '$0.75', bfl: 'N/A' } },
            { task: 'Generate 1 Image (1024x1024)', costs: { fal: '$0.055', heygen: 'N/A', gemini: '$0.04', bfl: '$0.055', openai: '$0.08', recraft: '$0.04', ideogram: '$0.08' } },
            { task: 'Generate 30s Speech', costs: { fal: 'N/A', heygen: 'N/A', gemini: 'N/A', openai: '$0.015', freellmapi: 'Free' } },
            { task: 'Generate 60s Music', costs: { fal: 'N/A', heygen: 'N/A', gemini: 'N/A', openai: 'N/A' } },
          ].map((item) => (
            <div key={item.task} className="p-3 rounded-lg bg-muted/50">
              <p className="font-medium mb-2">{item.task}</p>
              <div className="flex flex-wrap gap-2 text-sm">
                {Object.entries(item.costs).map(([provider, cost]) => (
                  <Badge key={provider} variant={cost === 'Free' ? 'success' : cost === 'N/A' ? 'secondary' : 'primary'}>
                    {provider}: {cost}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function ProviderCard({ provider, isExpanded, onToggle, onConfigure, onTest, onVisit }: any) {
  const config = {
    configured: { label: 'Configured', color: 'text-green-500', bg: 'bg-green-500/10', icon: CheckCircle },
    not_configured: { label: 'Not Configured', color: 'text-amber-500', bg: 'bg-amber-500/10', icon: AlertCircle },
    error: { label: 'Error', color: 'text-red-500', bg: 'bg-red-500/10', icon: AlertCircle },
  }[provider.status]

  const Icon = config.icon

  return (
    <Card className="overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-primary/10">
              <Cloud className="size-6 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold">{provider.name}</h3>
                <Badge variant={provider.status === 'configured' ? 'success' : 'warning'}>
                  {config.label}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{provider.category}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={onVisit} title="Visit Website">
              <Globe className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={onToggle}>
              <ChevronDown className={`size-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {provider.models.slice(0, 3).map((model) => (
            <Badge key={model} variant="secondary" className="text-xs">{model}</Badge>
          ))}
          {provider.models.length > 3 && (
            <Badge variant="secondary" className="text-xs">+{provider.models.length - 3} more</Badge>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <DollarSign className="size-3" />
              {provider.costRange}
            </span>
            <span className="flex items-center gap-1">
              <Zap className="size-3" />
              {provider.pricing}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onTest} disabled={provider.status !== 'configured'}>
              <RotateCcw className="size-3 me-1" />
              Test
            </Button>
            {provider.status !== 'configured' && (
              <Button variant="primary" size="sm" onClick={onConfigure}>
                <Settings className="size-3 me-1" />
                Configure
              </Button>
            )}
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 border-t border-border animate-in">
          <div className="grid sm:grid-cols-2 gap-4 pt-4">
            <div>
              <h4 className="font-medium mb-2">Models</h4>
              <div className="flex flex-wrap gap-2">
                {provider.models.map((model) => (
                  <Badge key={model} variant="secondary" className="text-xs">{model}</Badge>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2">Capabilities</h4>
              <div className="flex flex-wrap gap-2">
                {provider.features.map((feature) => (
                  <Badge key={feature} variant="secondary" className="text-xs">{feature}</Badge>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <h4 className="font-medium mb-2">Pricing</h4>
              <p className="text-sm text-muted-foreground">
                {provider.pricing} • Estimated range: {provider.costRange}
              </p>
            </div>
            <div className="sm:col-span-2 flex gap-2 pt-2">
              <Button variant="outline" onClick={onTest} disabled={provider.status !== 'configured'}>
                <RotateCcw className="size-3 me-1" />
                Test Connection
              </Button>
              <Button variant="outline" onClick={onVisit}>
                <Globe className="size-3 me-1" />
                Visit Website
              </Button>
              <Button variant="outline" onClick={onConfigure}>
                <Settings className="size-3 me-1" />
                Configure API Key
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}

// Need to import missing icons
import { Globe, ChevronDown, DollarSign, RotateCcw, Settings } from 'lucide-react'