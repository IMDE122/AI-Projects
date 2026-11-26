import { useState } from 'react'
import { Image, Sparkles, SlidersHorizontal, Download, Zap, CPU, Cloud, CheckCircle, X } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { useToast, toast } from '../components/Toaster'
import { useModelLibrary } from '../hooks/useModelLibrary'
import { useConnection } from '../hooks/useConnection'
import { Database } from 'lucide-react'

const aspectRatios = [
  { value: '1:1', label: '1:1 (Square)' },
  { value: '16:9', label: '16:9 (Landscape)' },
  { value: '9:16', label: '9:16 (Portrait)' },
  { value: '4:3', label: '4:3' },
  { value: '3:2', label: '3:2 (Photo)' },
  { value: '21:9', label: '21:9 (Ultrawide)' },
]

const qualityOptions = [
  { value: 'standard', label: 'Standard' },
  { value: 'hd', label: 'HD' },
  { value: 'ultra', label: 'Ultra' },
]

const examplePrompts = [
  'A futuristic cyberpunk cityscape at night, neon signs reflecting on wet streets, volumetric fog, cinematic lighting, highly detailed, 8K',
  'A minimalist product shot of wireless earbuds case, studio lighting, clean background, commercial photography',
  'An architectural visualization of a modern sustainable house, golden hour lighting, landscaping, photorealistic',
  'A fantasy character portrait, intricate armor, magical glow, detailed face, dramatic lighting, digital art',
  'A technical diagram showing a neural network architecture, clean lines, labels, educational style, white background',
]

export function ImageGeneration() {
  const { toast } = useToast()
  const { models } = useModelLibrary()
  const { browserCapabilities } = useConnection()

  const [prompt, setPrompt] = useState('')
  const [aspectRatio, setAspectRatio] = useState('1:1')
  const [model, setModel] = useState('auto')
  const [count, setCount] = useState(1)
  const [quality, setQuality] = useState('standard')
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [stage, setStage] = useState('')
  const [results, setResults] = useState<string[]>([])
  const [showResults, setShowResults] = useState(false)

  const imageModels = models.filter(m => m.tasks.includes('text_to_image') || m.tasks.includes('image_to_image'))

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.warning('Please enter a prompt')
      return
    }

    setIsGenerating(true)
    setProgress(0)
    setResults([])
    setShowResults(false)

    // Simulate generation stages
    const stages = [
      { stage: 'Prompt Enhancement', detail: 'Optimizing prompt for quality', progress: 20 },
      { stage: 'Image Generation', detail: `Generating with ${model}`, progress: 60 },
      { stage: 'Post-processing', detail: 'Applying enhancements', progress: 85 },
    ]

    for (const s of stages) {
      setStage(s.stage)
      setProgress(s.progress)
      await new Promise(r => setTimeout(r, 800 + Math.random() * 400))
    }

    setProgress(100)
    setStage('Complete')

    // Mock results - in real app, this would come from API
    const mockImages = Array.from({ length: count }, (_, i) =>
      `https://picsum.photos/seed/${Date.now() + i}/1024/1024`
    )
    setResults(mockImages)
    setShowResults(true)
    setIsGenerating(false)
    toast.success(`${count} image(s) generated successfully!`)
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight flex items-center gap-2">
              <Image className="size-8 text-primary" />
              Image Generation
            </h1>
            <p className="text-muted-foreground mt-1">Create images from text descriptions using AI</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Prompt Input */}
            <Card className="p-6">
              <label htmlFor="prompt" className="label block mb-3">Describe your image</label>
              <textarea
                id="prompt"
                className="textarea"
                placeholder="A futuristic cyberpunk cityscape at night, neon signs reflecting on wet streets, volumetric fog, cinematic lighting, highly detailed, 8K"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={4}
              />
              <p className="text-xs text-muted-foreground mt-2">Describe subject, style, lighting, composition, and mood</p>
            </Card>

            {/* Example Prompts */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium">Example Prompts</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {examplePrompts.map((example, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPrompt(example)}
                    className="px-3 py-1.5 rounded-lg text-sm border border-border bg-background hover:bg-accent transition-colors text-left"
                  >
                    {example.slice(0, 50)}...
                  </button>
                ))}
              </div>
            </Card>

            {/* Advanced Options */}
            <Card className="p-6">
              <h3 className="font-medium mb-4 flex items-center gap-2">
                <SlidersHorizontal className="size-5 text-primary" />
                Advanced Options
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="aspect" className="label block mb-1">Aspect Ratio</label>
                  <Select
                    id="aspect"
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value)}
                    options={aspectRatios}
                  />
                </div>
                <div>
                  <label htmlFor="model" className="label block mb-1">Model</label>
                  <Select
                    id="model"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    options={[
                      { value: 'auto', label: 'Auto (Best Available)' },
                      ...imageModels.map(m => ({ value: m.id, label: `${m.name} (${m.source})` })),
                    ]}
                  />
                </div>
                <div>
                  <label htmlFor="count" className="label block mb-1">Number of Images</label>
                  <Input
                    id="count"
                    type="number"
                    min="1"
                    max="4"
                    value={count}
                    onChange={(e) => setCount(Math.max(1, Math.min(4, parseInt(e.target.value) || 1)))}
                  />
                </div>
                <div>
                  <label htmlFor="quality" className="label block mb-1">Quality</label>
                  <Select
                    id="quality"
                    value={quality}
                    onChange={(e) => setQuality(e.target.value)}
                    options={qualityOptions}
                  />
                </div>
              </div>
            </Card>

            {/* Generate Button */}
            <Card className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <Button
                    size="lg"
                    className="w-full sm:w-auto"
                    onClick={handleGenerate}
                    disabled={isGenerating || !prompt.trim()}
                    startIcon={<Sparkles className="size-5" />}
                  >
                    {isGenerating ? 'Generating...' : 'Generate Images'}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    Estimated cost: ~${(0.02 * count).toFixed(3)}-${(0.10 * count).toFixed(2)} per image
                  </p>
                </div>
                {isGenerating && (
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-48 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="w-10 text-right">{progress}%</span>
                    </div>
                    <span>{stage}</span>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Capabilities */}
            <Card className="p-6 sticky top-24">
              <h3 className="font-medium mb-4 flex items-center gap-2">
                <Image className="size-5 text-primary" />
                Execution Routes
              </h3>
              <div className="space-y-3">
                {[
                  { name: 'Browser WebGPU', available: browserCapabilities.webgpu, icon: Zap, desc: 'Hardware accelerated' },
                  { name: 'WebAssembly SIMD', available: browserCapabilities.wasmSimd, icon: CPU, desc: 'CPU fallback' },
                  { name: 'Local Services', available: true, icon: CPU, desc: 'Ollama, ComfyUI, etc.' },
                  { name: 'Cloud Providers', available: true, icon: Cloud, desc: 'fal.ai, BFL, etc.' },
                ].map((cap) => (
                  <div key={cap.name} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${cap.available ? 'bg-green-500/10' : 'bg-muted'}`}>
                        <cap.icon className={`size-4 ${cap.available ? 'text-green-500' : 'text-muted-foreground'}`} />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{cap.name}</p>
                        <p className="text-xs text-muted-foreground">{cap.desc}</p>
                      </div>
                    </div>
                    <Badge variant={cap.available ? 'success' : 'secondary'} className="text-xs">
                      {cap.available ? 'Ready' : 'Unavailable'}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>

            {/* Available Models */}
            <Card className="p-6 sticky top-24" style={{ top: 'calc(env(safe-area-inset-top, 0px) + 6rem + 400px)' }}>
              <h3 className="font-medium mb-4 flex items-center gap-2">
                <Database className="size-5 text-primary" />
                Available Models ({imageModels.length})
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {imageModels.slice(0, 10).map((model) => (
                  <div key={model.id} className="p-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant={model.source === 'local' ? 'success' : 'primary'} className="text-xs">
                          {model.source}
                        </Badge>
                        <span className="text-sm font-medium truncate max-w-[150px]">{model.name}</span>
                      </div>
                      <Badge variant="secondary" className="text-xs">{model.format.toUpperCase()}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{model.architecture} • {model.parameterCount || 'Unknown size'}</p>
                  </div>
                ))}
                {imageModels.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">No image models available</p>
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Results Modal */}
        {showResults && results.length > 0 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowResults(false)}>
            <div className="bg-card rounded-xl border border-border max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between p-4 border-b border-border sticky top-0 bg-card/95 backdrop-blur z-10">
                <h2 className="text-lg font-semibold">Generation Complete</h2>
                <Button variant="ghost" size="icon" onClick={() => setShowResults(false)}>
                  <X className="size-5" />
                </Button>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  {results.map((url, i) => (
                    <div key={i} className="aspect-square bg-muted rounded-lg overflow-hidden relative group">
                      <img
                        src={url}
                        alt={`Generated image ${i + 1}`}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="primary" size="icon" onClick={() => downloadImage(url)}>
                          <Download className="size-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-end gap-2 p-4 border-t border-border sticky bottom-0 bg-card/95 backdrop-blur z-10">
                  <Button variant="outline" onClick={() => handleGenerate()}>
                    <Sparkles className="size-4" />
                    Regenerate
                  </Button>
                  <Button onClick={() => { /* save to history */ setShowResults(false); toast.success('Saved to history') }}>
                    Save to History
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function downloadImage(url: string) {
  const a = document.createElement('a')
  a.href = url
  a.download = `image-${Date.now()}.png`
  a.target = '_blank'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}