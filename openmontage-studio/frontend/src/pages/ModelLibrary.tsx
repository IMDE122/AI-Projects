import { useState, useMemo } from 'react'
import { Search, Filter, Download, CheckCircle, AlertCircle, Trash2, ExternalLink, CPU, Cloud, Database, Zap, Smartphone } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { useModelLibrary } from '../hooks/useModelLibrary'
import { useToast } from '../components/Toaster'
import { Badge } from '../components/ui/Badge'
import { Select } from '../components/ui/Select'

const formatIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  gguf: CPU,
  onnx: Zap,
  safetensors: Database,
  pytorch: CPU,
  comfyui_workflow: CPU,
}

const sourceBadges: Record<string, { variant: string; icon: React.ComponentType<{ className?: string }> }> = {
  local: { variant: 'success', icon: Smartphone },
  cloud: { variant: 'primary', icon: Cloud },
  builtin: { variant: 'secondary', icon: Database },
}

interface SelectOption {
  value: string
  label: string
}

export function ModelLibrary() {
  const { models, isLoading, refetch, scanModels, isScanning, validateModel, isValidating, deleteModel, isDeleting } = useModelLibrary()
  const { stats } = useModelLibrary()
  const { toast } = useToast()

  const [search, setSearch] = useState('')
  const [sourceFilter, setSourceFilter] = useState<string>('all')
  const [formatFilter, setFormatFilter] = useState<string>('all')
  const [taskFilter, setTaskFilter] = useState<string>('all')

  const sources = useMemo(() => ['all', ...new Set(models.map(m => m.source))], [models])
  const formats = useMemo(() => ['all', ...new Set(models.map(m => m.format))], [models])
  const tasks = useMemo(() => ['all', ...new Set(models.flatMap(m => m.tasks))], [models])

  const filteredModels = useMemo(() => {
    return models.filter(model => {
      if (search && !model.name.toLowerCase().includes(search.toLowerCase()) &&
          !model.architecture.toLowerCase().includes(search.toLowerCase()) &&
          !model.description?.toLowerCase().includes(search.toLowerCase())) {
        return false
      }
      if (sourceFilter !== 'all' && model.source !== sourceFilter) return false
      if (formatFilter !== 'all' && model.format !== formatFilter) return false
      if (taskFilter !== 'all' && !model.tasks.includes(taskFilter)) return false
      return true
    })
  }, [models, search, sourceFilter, formatFilter, taskFilter])

  const handleScan = () => {
    scanModels()
    toast.info('Scanning for local models...')
  }

  const handleValidate = (model: typeof models[0]) => {
    validateModel(model.id)
    toast.info(`Validating ${model.name}...`)
  }

  const handleDelete = (model: typeof models[0]) => {
    if (confirm(`Delete ${model.name}? This action cannot be undone.`)) {
      deleteModel(model.id)
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Model Library</h1>
          <p className="text-muted-foreground mt-1">Manage and discover AI models for local and cloud execution</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleScan} disabled={isScanning} startIcon={<CPU className="size-4" />}>
            {isScanning ? 'Scanning...' : 'Scan Local Models'}
          </Button>
          <Button onClick={() => refetch()} disabled={isLoading} startIcon={<Database className="size-4" />}>
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Models</p>
              <p className="text-3xl font-bold">{stats.total_models || models.length}</p>
            </div>
            <div className="p-3 rounded-xl bg-primary/10">
              <Database className="size-6 text-primary" />
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Local Models</p>
              <p className="text-3xl font-bold">{stats.by_source?.local || models.filter(m => m.source === 'local').length}</p>
            </div>
            <div className="p-3 rounded-xl bg-green-500/10">
              <Smartphone className="size-6 text-green-500" />
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Cloud Models</p>
              <p className="text-3xl font-bold">{stats.by_source?.cloud || models.filter(m => m.source === 'cloud').length}</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-500/10">
              <Cloud className="size-6 text-blue-500" />
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Local Storage</p>
              <p className="text-3xl font-bold">{(stats.local_storage_mb || 0).toFixed(1)} MB</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10">
              <CPU className="size-6 text-amber-500" />
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search models..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              options={sources.map(s => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))}
              placeholder="Source"
            />
            <Select
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value)}
              options={formats.map(f => ({ value: f, label: f.toUpperCase() }))}
              placeholder="Format"
            />
            <Select
              value={taskFilter}
              onChange={(e) => setTaskFilter(e.target.value)}
              options={tasks.map(t => ({ value: t, label: t.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()) }))}
              placeholder="Task"
            />
          </div>
        </div>
      </Card>

      {/* Models Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="p-6 skeleton animate-pulse" />
          ))}
        </div>
      ) : filteredModels.length === 0 ? (
        <Card className="p-12 text-center">
          <Database className="size-16 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium mb-2">No models found</h3>
          <p className="text-muted-foreground mb-4">Try adjusting your filters or scan for local models</p>
          <Button onClick={handleScan} startIcon={<CPU className="size-4" />}>
            Scan for Models
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredModels.map((model) => (
            <ModelCard
              key={model.id}
              model={model}
              onValidate={() => handleValidate(model)}
              onDelete={() => handleDelete(model)}
              isValidating={isValidating}
              isDeleting={isDeleting}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function ModelCard({ model, onValidate, onDelete, isValidating, isDeleting }: {
  model: any
  onValidate: () => void
  onDelete: () => void
  isValidating: boolean
  isDeleting: boolean
}) {
  const FormatIcon = formatIcons[model.format] || Database
  const sourceInfo = sourceBadges[model.source] || { variant: 'secondary', icon: Database }
  const SourceIcon = sourceInfo.icon

  const statusColors: Record<string, string> = {
    available: 'bg-green-500/10 text-green-500',
    downloading: 'bg-blue-500/10 text-blue-500',
    missing: 'bg-red-500/10 text-red-500',
    corrupted: 'bg-red-500/10 text-red-500',
    incompatible: 'bg-amber-500/10 text-amber-500',
    validating: 'bg-blue-500/10 text-blue-500',
  }

  return (
    <Card className="p-4 h-full flex flex-col">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <FormatIcon className={`size-5 ${model.format === 'gguf' ? 'text-green-500' : model.format === 'onnx' ? 'text-blue-500' : 'text-purple-500'}`} />
          <SourceIcon className="size-4 text-muted-foreground" />
        </div>
        <Badge variant={sourceInfo.variant as any} className="text-xs">
          {model.source.charAt(0).toUpperCase() + model.source.slice(1)}
        </Badge>
      </div>

      <h3 className="font-medium text-foreground mb-1 line-clamp-1">{model.name}</h3>
      <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{model.description || `Architecture: ${model.architecture}`}</p>

      <div className="flex flex-wrap gap-1 mb-3">
        {model.tasks.slice(0, 3).map((task: string) => (
          <Badge key={task} variant="secondary" className="text-xs">
            {task.replace('_', ' ')}
          </Badge>
        ))}
        {model.tasks.length > 3 && (
          <Badge variant="secondary" className="text-xs">
            +{model.tasks.length - 3} more
          </Badge>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
        <span className="flex items-center gap-1">
          <CPU className="size-3" />
          {model.parameterCount || 'Unknown params'}
        </span>
        <span className="flex items-center gap-1">
          <CPU className="size-3" />
          {model.format.toUpperCase()}
        </span>
        {model.sizeBytes > 0 && (
          <span className="flex items-center gap-1">
            <Database className="size-3" />
            {(model.sizeBytes / (1024 * 1024)).toFixed(1)} MB
          </span>
        )}
      </div>

      <div className="mt-auto pt-3 border-t border-border">
        <div className="flex items-center justify-between mb-3">
          <Badge
            className={statusColors[model.status] || 'bg-muted'}
            variant="secondary"
          >
            {model.status.charAt(0).toUpperCase() + model.status.slice(1)}
          </Badge>
          {model.costPerUnit && model.costPerUnit > 0 && (
            <span className="text-xs text-muted-foreground">
              ${model.costPerUnit}/{model.costUnit}
            </span>
          )}
        </div>

        <div className="flex gap-2">
          {model.source === 'local' && model.status !== 'available' && (
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={onValidate}
              disabled={isValidating}
              startIcon={<CheckCircle className="size-3" />}
            >
              Validate
            </Button>
          )}
          {model.source === 'cloud' && model.downloadUrl && (
            <a
              href={model.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost size-8"
              title="View provider"
            >
              <ExternalLink className="size-4" />
            </a>
          )}
          {model.source === 'local' && model.localPath && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onDelete}
              disabled={isDeleting}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}

// Need to add missing UI components
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'