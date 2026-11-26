import { useState } from 'react'
import { Cpu, Sparkles, Download, Upload, Play, Pause, Square, Settings, Zap, GitBranch, FileJson } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { useToast, toast } from '../components/Toaster'
import { useConnection } from '../hooks/useConnection'

const workflowTemplates = [
  { id: 'wan22-t2v', name: 'WAN 2.2 Text-to-Video', category: 'Video', nodes: 24 },
  { id: 'wan22-i2v', name: 'WAN 2.2 Image-to-Video', category: 'Video', nodes: 28 },
  { id: 'sdxl-t2i', name: 'SDXL Text-to-Image', category: 'Image', nodes: 18 },
  { id: 'flux-t2i', name: 'FLUX Text-to-Image', category: 'Image', nodes: 20 },
  { id: 'ltx-video', name: 'LTX Video', category: 'Video', nodes: 15 },
  { id: 'animate-diff', name: 'AnimateDiff', category: 'Video', nodes: 22 },
]

export function ComfyUIWorkflows() {
  const { toast } = useToast()
  const { localhostServices } = useConnection()

  const [activeTab, setActiveTab] = useState<'templates' | 'custom' | 'queue' | 'history'>('templates')
  const [isExecuting, setIsExecuting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentNode, setCurrentNode] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null)
  const [workflowJson, setWorkflowJson] = useState('')

  const comfyuiAvailable = localhostServices.comfyui?.available

  const handleExecute = async () => {
    if (!comfyuiAvailable) {
      toast.error('ComfyUI not connected')
      return
    }

    const template = selectedTemplate || workflowJson
    if (!template) {
      toast.warning('Select a template or provide custom workflow')
      return
    }

    setIsExecuting(true)
    setProgress(0)

    // Simulate execution
    const nodes = ['CLIP Text Encode', 'KSampler', 'VAE Decode', 'Save Video']
    for (const node of nodes) {
      setCurrentNode(node)
      setProgress(p => p + 25)
      await new Promise(r => setTimeout(r, 1000 + Math.random() * 500))
    }

    setProgress(100)
    setIsExecuting(false)
    toast.success('Workflow executed successfully!')
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight flex items-center gap-2">
            <Cpu className="size-8 text-primary" />
            ComfyUI Workflows
          </h1>
          <p className="text-muted-foreground mt-1">Execute ComfyUI workflows for advanced AI generation</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={comfyuiAvailable ? 'success' : 'destructive'}>
            {comfyuiAvailable ? 'Connected' : 'Disconnected'}
          </Badge>
        </div>
      </div>

      {/* Connection Status */}
      {!comfyuiAvailable && (
        <Card className="p-4 border-amber-500/50 bg-amber-500/5">
          <div className="flex items-center gap-3">
            <Zap className="size-5 text-amber-500" />
            <div>
              <h3 className="font-medium">ComfyUI Not Connected</h3>
              <p className="text-sm text-muted-foreground">
                Start ComfyUI server on port 8188 to enable workflow execution.
                <code className="ml-2 px-2 py-0.5 bg-muted rounded text-xs">python main.py --listen</code>
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-muted/50 rounded-lg p-1">
        {[
          { id: 'templates', label: 'Templates', icon: GitBranch },
          { id: 'custom', label: 'Custom Workflow', icon: FileJson },
          { id: 'queue', label: 'Queue', icon: ListTodo },
          { id: 'history', label: 'History', icon: History },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`tab-btn ${activeTab === tab.id ? 'tab-btn-active' : 'tab-btn-inactive'}`}
          >
            <tab.icon className="size-4 me-2" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {workflowTemplates.map((template) => (
            <Card
              key={template.id}
              className={`p-4 cursor-pointer transition-all ${selectedTemplate === template.id ? 'border-primary bg-primary/5' : ''}`}
              onClick={() => setSelectedTemplate(selectedTemplate === template.id ? null : template.id)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Cpu className="size-5 text-primary" />
                </div>
                <Badge variant="secondary" className="text-xs">{template.category}</Badge>
              </div>
              <h3 className="font-medium mb-1">{template.name}</h3>
              <p className="text-sm text-muted-foreground mb-3">{template.nodes} nodes</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {selectedTemplate === template.id ? 'Selected' : 'Click to select'}
                </span>
                <Button
                  size="sm"
                  variant={selectedTemplate === template.id ? 'primary' : 'outline'}
                  onClick={(e) => { e.stopPropagation(); handleExecute() }}
                  disabled={!comfyuiAvailable || isExecuting}
                >
                  {isExecuting ? 'Running...' : 'Execute'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Custom Workflow Tab */}
      {activeTab === 'custom' && (
        <Card className="p-6">
          <h3 className="font-medium mb-4">Custom Workflow JSON</h3>
          <textarea
            className="textarea font-mono text-sm"
            placeholder='Paste your ComfyUI workflow JSON here...'
            value={workflowJson}
            onChange={(e) => setWorkflowJson(e.target.value)}
            rows={20}
          />
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => { /* upload workflow file */ }}>
              <Upload className="size-4" />
              Load from File
            </Button>
            <Button onClick={handleExecute} disabled={!comfyuiAvailable || isExecuting || !workflowJson}>
              <Play className="size-4" />
              Execute Workflow
            </Button>
          </div>
        </Card>
      )}

      {/* Queue Tab */}
      {activeTab === 'queue' && (
        <Card className="p-6">
          <h3 className="font-medium mb-4">Execution Queue</h3>
          {isExecuting ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Running: {selectedTemplate || 'Custom Workflow'}</span>
                  <Badge variant="primary">Running</Badge>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-sm text-muted-foreground mt-2">
                  <span>Current Node: {currentNode || 'Initializing...'}</span>
                  <span>{progress}%</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Square className="size-16 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">No workflows in queue</p>
            </div>
          )}
        </Card>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <Card className="p-6">
          <h3 className="font-medium mb-4">Execution History</h3>
          <div className="text-center py-12">
            <History className="size-16 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">No execution history yet</p>
          </div>
        </Card>
      )}

      {/* Sidebar */}
      <div className="lg:hidden">
        <Card className="p-4">
          <h3 className="font-medium mb-4 flex items-center gap-2">
            <Cpu className="size-5 text-primary" />
            ComfyUI Status
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span>Server</span>
              <Badge variant={comfyuiAvailable ? 'success' : 'destructive'}>
                {comfyuiAvailable ? 'Online' : 'Offline'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span>Models Loaded</span>
              <span className="text-muted-foreground">{localhostServices.comfyui?.models?.length || 0}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

// Need to import missing icons
import { ListTodo, History, Upload } from 'lucide-react'