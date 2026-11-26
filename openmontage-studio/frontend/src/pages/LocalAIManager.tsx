import { useState, useEffect } from 'react'
import { Smartphone, CPU, Download, Upload, Trash2, CheckCircle, AlertCircle, RotateCcw, Search, Zap, Database } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { useToast, toast } from '../components/Toaster'
import { useModelLibrary } from '../hooks/useModelLibrary'
import { useConnection } from '../hooks/useConnection'

interface AndroidModel {
  id: string
  name: string
  format: string
  size: number
  path: string
  status: 'available' | 'downloading' | 'missing' | 'validating'
  architecture: string
  quantization: string
}

export function LocalAIManager() {
  const { toast } = useToast()
  const { androidConnected, localhostServices, browserCapabilities } = useConnection()
  const { scanModels } = useModelLibrary()

  const [androidModels, setAndroidModels] = useState<AndroidModel[]>([])
  const [isScanning, setIsScanning] = useState(false)
  const [isLoadingModel, setIsLoadingModel] = useState<string | null>(null)
  const [searchPath, setSearchPath] = useState('/storage/emulated/0/Models')
  const [activeTab, setActiveTab] = useState<'android' | 'browser' | 'localhost'>('android')

  // Mock Android models - in real app, this would come from the Android bridge
  useEffect(() => {
    if (androidConnected) {
      loadAndroidModels()
    }
  }, [androidConnected])

  const loadAndroidModels = async () => {
    // This would call the Android bridge API
    // Mock data for now
    setAndroidModels([
      {
        id: 'llama-3.2-3b-q4',
        name: 'Llama 3.2 3B Instruct',
        format: 'GGUF',
        size: 2048 * 1024 * 1024,
        path: '/storage/emulated/0/Models/llama-3.2-3b-instruct-q4_k_m.gguf',
        status: 'available',
        architecture: 'llama',
        quantization: 'Q4_K_M',
      },
      {
        id: 'mistral-7b-q4',
        name: 'Mistral 7B Instruct v0.3',
        format: 'GGUF',
        size: 4096 * 1024 * 1024,
        path: '/storage/emulated/0/Models/mistral-7b-instruct-v0.3-q4_k_m.gguf',
        status: 'available',
        architecture: 'mistral',
        quantization: 'Q4_K_M',
      },
      {
        id: 'phi-3.5-q4',
        name: 'Phi-3.5 Mini Instruct',
        format: 'GGUF',
        size: 2048 * 1024 * 1024,
        path: '/storage/emulated/0/Models/phi-3.5-mini-instruct-q4_k_m.gguf',
        status: 'missing',
        architecture: 'phi',
        quantization: 'Q4_K_M',
      },
    ])
  }

  const handleScan = async () => {
    setIsScanning(true)
    try {
      scanModels()
      await loadAndroidModels()
      toast.success('Model scan completed')
    } catch {
      toast.error('Failed to scan models')
    } finally {
      setIsScanning(false)
    }
  }

  const handleLoadModel = async (model: AndroidModel) => {
    setIsLoadingModel(model.id)
    // Would call Android bridge to load model
    await new Promise(r => setTimeout(r, 2000))
    setAndroidModels(prev => prev.map(m => m.id === model.id ? { ...m, status: 'available' } : m))
    setIsLoadingModel(null)
    toast.success(`${model.name} loaded successfully`)
  }

  const handleValidateModel = async (model: AndroidModel) => {
    setAndroidModels(prev => prev.map(m => m.id === model.id ? { ...m, status: 'validating' } : m))
    // Would call Android bridge to validate
    await new Promise(r => setTimeout(r, 1500))
    setAndroidModels(prev => prev.map(m => m.id === model.id ? { ...m, status: 'available' } : m))
    toast.success(`${model.name} validated`)
  }

  const formatSize = (bytes: number) => {
    const gb = bytes / (1024 * 1024 * 1024)
    return gb >= 1 ? `${gb.toFixed(1)} GB` : `${(bytes / (1024 * 1024)).toFixed(0)} MB`
  }

  const statusColors: Record<string, string> = {
    available: 'bg-green-500/10 text-green-500',
    downloading: 'bg-blue-500/10 text-blue-500',
    missing: 'bg-red-500/10 text-red-500',
    validating: 'bg-blue-500/10 text-blue-500',
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight flex items-center gap-2">
            <Smartphone className="size-8 text-primary" />
            Local AI Manager
          </h1>
          <p className="text-muted-foreground mt-1">Manage local AI models and runtimes</p>
        </div>
        <Button onClick={handleScan} disabled={isScanning} startIcon={<RotateCcw className="size-4" />}>
          {isScanning ? 'Scanning...' : 'Scan for Models'}
        </Button>
      </div>

      {/* Runtime Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${androidConnected ? 'bg-green-500/10' : 'bg-muted'}`}>
              <Smartphone className={`size-6 ${androidConnected ? 'text-green-500' : 'text-muted-foreground'}`} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Android Runtime</p>
              <p className="font-medium">{androidConnected ? 'Connected' : 'Not Connected'}</p>
            </div>
          </div>
          {androidConnected && (
            <div className="mt-3 text-xs text-muted-foreground">
              <p>llama.cpp + ONNX Runtime ready</p>
              <p>Model auto-discovery enabled</p>
            </div>
          )}
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${browserCapabilities.webgpu ? 'bg-green-500/10' : 'bg-muted'}`}>
              <Zap className={`size-6 ${browserCapabilities.webgpu ? 'text-green-500' : 'text-muted-foreground'}`} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Browser WebGPU</p>
              <p className="font-medium">{browserCapabilities.webgpu ? 'Supported' : 'Not Supported'}</p>
            </div>
          </div>
          <div className="mt-3 text-xs text-muted-foreground">
            <p>Adapter: {browserCapabilities.webgpuAdapter || 'N/A'}</p>
            <p>WASM SIMD: {browserCapabilities.wasmSimd ? 'Yes' : 'No'}</p>
            <p>Device Memory: {browserCapabilities.deviceMemoryGB} GB</p>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${Object.values(localhostServices).some(s => s.available) ? 'bg-green-500/10' : 'bg-muted'}`}>
              <CPU className={`size-6 ${Object.values(localhostServices).some(s => s.available) ? 'text-green-500' : 'text-muted-foreground'}`} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Local Services</p>
              <p className="font-medium">
                {Object.values(localhostServices).filter(s => s.available).length} active
              </p>
            </div>
          </div>
          <div className="mt-3 space-y-1 text-xs text-muted-foreground">
            {Object.entries(localhostServices).map(([name, service]) => (
              <div key={name} className="flex items-center gap-2">
                <span className={service.available ? 'text-green-500' : 'text-muted-foreground'}>
                  {service.available ? '●' : '○'}
                </span>
                <span className="capitalize">{name}</span>
                {service.available && service.models.length > 0 && (
                  <span className="text-muted-foreground">({service.models.length} models)</span>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-muted/50 rounded-lg p-1">
        <button
          onClick={() => setActiveTab('android')}
          className={`tab-btn ${activeTab === 'android' ? 'tab-btn-active' : 'tab-btn-inactive'}`}
        >
          <Smartphone className="size-4 me-2" />
          Android Models ({androidModels.length})
        </button>
        <button
          onClick={() => setActiveTab('browser')}
          className={`tab-btn ${activeTab === 'browser' ? 'tab-btn-active' : 'tab-btn-inactive'}`}
        >
          <Zap className="size-4 me-2" />
          Browser Models
        </button>
        <button
          onClick={() => setActiveTab('localhost')}
          className={`tab-btn ${activeTab === 'localhost' ? 'tab-btn-active' : 'tab-btn-inactive'}`}
        >
          <CPU className="size-4 me-2" />
          Local Services
        </button>
      </div>

      {/* Android Models Tab */}
      {activeTab === 'android' && (
        <Card className="p-4">
          {androidModels.length === 0 ? (
            <div className="text-center py-12">
              <Smartphone className="size-16 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium mb-2">No Android models found</h3>
              <p className="text-muted-foreground mb-4">Connect your Android device and scan for models</p>
              <Button onClick={handleScan} startIcon={<RotateCcw className="size-4" />}>
                Scan for Models
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {androidModels.map((model) => (
                <div key={model.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-primary/10">
                      <Database className="size-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium">{model.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {model.architecture} • {model.quantization} • {formatSize(model.size)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      className={statusColors[model.status]}
                      variant="secondary"
                    >
                      {model.status.charAt(0).toUpperCase() + model.status.slice(1)}
                    </Badge>
                    {model.status === 'missing' && (
                      <Button variant="outline" size="sm" onClick={() => handleValidateModel(model)}>
                        <RotateCcw className="size-3" />
                        Validate
                      </Button>
                    )}
                    {model.status === 'available' && (
                      <Button variant="ghost" size="sm" onClick={() => handleLoadModel(model)} disabled={isLoadingModel === model.id}>
                        {isLoadingModel === model.id ? (
                          <RotateCcw className="size-3 animate-spin" />
                        ) : (
                          <CheckCircle className="size-3" />
                        )}
                      </Button>
                    )}
                    {model.status !== 'available' && model.status !== 'missing' && (
                      <Button variant="ghost" size="sm" onClick={() => handleLoadModel(model)} disabled={isLoadingModel === model.id}>
                        {isLoadingModel === model.id ? (
                          <RotateCcw className="size-3 animate-spin" />
                        ) : (
                          <Download className="size-3" />
                        )}
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )
        </Card>
      )}

      {/* Browser Models Tab */}
      {activeTab === 'browser' && (
        <Card className="p-4">
          <div className="text-center py-12">
            <Zap className="size-16 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">Browser Model Management</h3>
            <p className="text-muted-foreground mb-4">
              Models for browser inference (WebGPU/WebAssembly) are managed through the Model Library.
              ONNX format models can be loaded directly in the browser.
            </p>
            <Button asChild>
              <a href="/models">Open Model Library</a>
            </Button>
          </div>
        </Card>
      )}

      {/* Local Services Tab */}
      {activeTab === 'localhost' && (
        <Card className="p-4">
          {Object.keys(localhostServices).length === 0 ? (
            <div className="text-center py-12">
              <CPU className="size-16 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium mb-2">No local services detected</h3>
              <p className="text-muted-foreground mb-4">
                Start local AI services like Ollama, LM Studio, or ComfyUI to see them here.
              </p>
              <div className="space-y-2 text-left max-w-md mx-auto">
                <div className="p-3 rounded-lg bg-muted">
                  <p className="font-medium">Ollama</p>
                  <p className="text-sm text-muted-foreground">ollama serve (port 11434)</p>
                </div>
                <div className="p-3 rounded-lg bg-muted">
                  <p className="font-medium">LM Studio</p>
                  <p className="text-sm text-muted-foreground">Enable local server in settings (port 1234)</p>
                </div>
                <div className="p-3 rounded-lg bg-muted">
                  <p className="font-medium">ComfyUI</p>
                  <p className="text-sm text-muted-foreground">python main.py --listen (port 8188)</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(localhostServices).map(([name, service]) => (
                <div key={name} className="p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${service.available ? 'bg-green-500/10' : 'bg-muted'}`}>
                        <CPU className={`size-5 ${service.available ? 'text-green-500' : 'text-muted-foreground'}`} />
                      </div>
                      <div>
                        <h4 className="font-medium capitalize">{name}</h4>
                        <p className="text-sm text-muted-foreground">{service.url}</p>
                      </div>
                    </div>
                    <Badge variant={service.available ? 'success' : 'secondary'}>
                      {service.available ? 'Running' : 'Stopped'}
                    </Badge>
                  </div>
                  {service.models.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {service.models.slice(0, 10).map((model) => (
                        <Badge key={model} variant="secondary" className="text-xs">
                          {model}
                        </Badge>
                      ))}
                      {service.models.length > 10 && (
                        <Badge variant="secondary" className="text-xs">
                          +{service.models.length - 10} more
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  )
}