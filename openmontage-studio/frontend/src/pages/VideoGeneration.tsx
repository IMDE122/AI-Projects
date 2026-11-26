import { useState } from 'react'
import { Video, Sparkles, SlidersHorizontal, Download, Zap, CPU, Cloud, CheckCircle, X, Image as ImageIcon } from 'lucide-react'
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
  { value: '16:9', label: '16:9 (Landscape)' },
  { value: '9:16', label: '9:16 (Vertical/Stories)' },
  { value: '1:1', label: '1:1 (Square)' },
  { value: '4:3', label: '4:3 (Standard)' },
  { value: '21:9', label: '21:9 (Cinematic)' },
]

const pipelineOptions = [
  { value: 'animated-explainer', label: 'Animated Explainer', desc: 'Topic → fully generated explainer' },
  { value: 'cinematic', label: 'Cinematic', desc: 'Trailer, teaser, mood-led edits' },
  { value: 'avatar-spokesperson', label: 'Avatar Spokesperson', desc: 'Presenter-led avatar/lip-sync videos' },
  { value: 'animation', label: 'Animation', desc: 'Motion graphics, Manim, diagrams' },
  { value: 'talking-head', label: 'Talking Head', desc: 'Footage-led speaker videos' },
  { value: 'screen-demo', label: 'Screen Demo', desc: 'Screen recordings and walkthroughs' },
  { value: 'clip-factory', label: 'Clip Factory', desc: 'Many clips from one long source' },
  { value: 'podcast-repurpose', label: 'Podcast Repurpose', desc: 'Podcast highlights and derivatives' },
  { value: 'hybrid', label: 'Hybrid', desc: 'Source footage plus support visuals' },
  { value: 'localization-dub', label: 'Localization Dub', desc: 'Subtitle, dub, and translated variants' },
  { value: 'documentary-montage', label: 'Documentary Montage', desc: 'Real-footage thematic montage' },
  { value: 'character-animation', label: 'Character Animation', desc: 'Local rigged cartoon characters' },
]

const examplePrompts = [
  'A cinematic trailer for a sci-fi concept: humanity receives a warning from 1000 years in the future, dramatic lighting, epic scale',
  'An animated explainer about how CRISPR gene editing works, clean motion graphics, educational style',
  'A 60-second avatar spokesperson video announcing a company rebrand, professional presenter, modern office background',
  'Screen recording of a dashboard workflow, polished product demo with captions and voiceover, smooth cursor movements',
]

export function VideoGeneration() {
  const { toast } = useToast()
  const { models } = useModelLibrary()
  const { browserCapabilities } = useConnection()

  const [prompt, setPrompt] = useState('')
  const [aspectRatio, setAspectRatio] = useState('16:9')
  const [duration, setDuration] = useState(5)
  const [model, setModel] = useState('auto')
  const [runtime, setRuntime] = useState('auto')
  const [pipeline, setPipeline] = useState('animated-explainer')
  const [referenceImage, setReferenceImage] = useState<File | null>(null)
  const [referencePreview, setReferencePreview] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [stage, setStage] = useState('')
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  const [showResults, setShowResults] = useState(false)

  const videoModels = models.filter(m => m.tasks.includes('text_to_video') || m.tasks.includes('image_to_video'))

  const handleReferenceImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.warning('Please select an image file')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.warning('Image must be less than 10MB')
      return
    }

    setReferenceImage(file)
    const reader = new FileReader()
    reader.onload = (e) => setReferencePreview(e.target?.result as string)
    reader.readAsDataURL(file)
  }

  const removeReferenceImage = () => {
    setReferenceImage(null)
    setReferencePreview(null)
  }

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.warning('Please enter a prompt')
      return
    }

    setIsGenerating(true)
    setProgress(0)
    setResultUrl(null)
    setShowResults(false)

    // Simulate pipeline stages
    const stages = [
      { stage: 'Research', detail: 'Gathering information and references', progress: 10 },
      { stage: 'Script Writing', detail: 'Creating narrative structure', progress: 25 },
      { stage: 'Scene Planning', detail: 'Designing visual sequence', progress: 40 },
      { stage: 'Asset Generation', detail: `Generating video with ${model}`, progress: 60 },
      { stage: 'Composition', detail: `Rendering with ${runtime}`, progress: 80 },
      { stage: 'Finalizing', detail: 'Encoding and optimization', progress: 95 },
    ]

    for (const s of stages) {
      setStage(s.stage)
      setProgress(s.progress)
      await new Promise(r => setTimeout(r, 800 + Math.random() * 500))
    }

    setProgress(100)
    setStage('Complete')

    // Mock result
    setResultUrl('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4')
    setShowResults(true)
    setIsGenerating(false)
    toast.success('Video generated successfully!')
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight flex items-center gap-2">
              <Video className="size-8 text-primary" />
              Video Generation
            </h1>
            <p className="text-muted-foreground mt-1">Create videos from text using AI pipelines</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Prompt Input */}
            <Card className="p-6">
              <label htmlFor="prompt" className="label block mb-3">Describe your video</label>
              <textarea
                id="prompt"
                className="textarea"
                placeholder="A cinematic drone shot flying over a misty coastal city at golden hour, waves crashing against cliffs, volumetric lighting, 4K"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={4}
              />
              <p className="text-xs text-muted-foreground mt-2">Be descriptive: include camera movement, lighting, style, mood, and subject details</p>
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
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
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
                  <label htmlFor="duration" className="label block mb-1">Duration (seconds)</label>
                  <Input
                    id="duration"
                    type="number"
                    min="1"
                    max="30"
                    value={duration}
                    onChange={(e) => setDuration(Math.max(1, Math.min(30, parseInt(e.target.value) || 5)))}
                  />
                </div>
                <div>
                  <label htmlFor="model" className="label block mb-1">Model / Provider</label>
                  <Select
                    id="model"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    options={[
                      { value: 'auto', label: 'Auto (Best Available)' },
                      ...videoModels.map(m => ({ value: m.id, label: `${m.name} (${m.source})` })),
                    ]}
                  />
                </div>
                <div>
                  <label htmlFor="runtime" className="label block mb-1">Composition Runtime</label>
                  <Select
                    id="runtime"
                    value={runtime}
                    onChange={(e) => setRuntime(e.target.value)}
                    options={[
                      { value: 'auto', label: 'Auto (Best Available)' },
                      { value: 'remotion', label: 'Remotion (React Components)' },
                      { value: 'hyperframes', label: 'HyperFrames (HTML/GSAP)' },
                      { value: 'ffmpeg', label: 'FFmpeg (Video Only)' },
                    ]}
                  />
                </div>
              </div>

              {/* Reference Image Upload */}
              <div className="pt-4 border-t border-border">
                <label className="label block mb-2">Reference Image (Image-to-Video)</label>
                <div className="relative">
                  <input
                    type="file"
                    id="reference-image"
                    className="sr-only"
                    accept="image/*"
                    onChange={handleReferenceImage}
                  />
                  {referencePreview ? (
                    <div className="relative">
                      <img
                        src={referencePreview}
                        alt="Reference image preview"
                        className="max-h-40 rounded-lg border border-border"
                      />
                      <button
                        type="button"
                        onClick={removeReferenceImage}
                        className="absolute top-2 right-2 btn-ghost size-8"
                        aria-label="Remove reference image"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="reference-image"
                      className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary/50 transition-colors cursor-pointer"
                    >
                      <ImageIcon className="size-12 mx-auto text-muted-foreground mb-3" />
                      <p className="text-sm text-muted-foreground">Drag & drop or click to upload a reference image</p>
                      <p className="text-xs text-muted-foreground mt-1">Optional: guides the video generation with visual reference</p>
                    </label>
                  )}
                </div>
              </div>
            </Card>

            {/* Pipeline Selection */}
            <Card className="p-6">
              <h3 className="font-medium mb-4">Pipeline</h3>
              <p className="text-sm text-muted-foreground mb-4">Choose a pipeline for structured multi-stage production</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {pipelineOptions.map((p) => (
                  <label
                    key={p.value}
                    className={`pipeline-option card-hover p-4 cursor-pointer ${pipeline === p.value ? 'border-primary bg-primary/5' : ''}`}
                  >
                    <input
                      type="radio"
                      name="pipeline"
                      value={p.value}
                      className="sr-only peer"
                      checked={pipeline === p.value}
                      onChange={() => setPipeline(p.value)}
                    />
                    <div className="flex items-start gap-3">
                      <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Video className="size-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{p.label}</p>
                        <p className="text-xs text-muted-foreground">{p.desc}</p>
                      </div>
                    </div>
                  </label>
                ))}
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
                    {isGenerating ? 'Generating...' : 'Generate Video'}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    Estimated cost: ~$0.50-$1.50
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
                <Video className="size-5 text-primary" />
                Execution Routes
              </h3>
              <div className="space-y-3">
                {[
                  { name: 'Browser WebGPU', available: browserCapabilities.webgpu, icon: Zap, desc: 'Hardware accelerated' },
                  { name: 'WebAssembly SIMD', available: browserCapabilities.wasmSimd, icon: CPU, desc: 'CPU fallback' },
                  { name: 'Android Runtime', available: false, icon: Smartphone, desc: 'Native llama.cpp/ONNX' },
                  { name: 'Local Services', available: true, icon: CPU, desc: 'ComfyUI, Ollama' },
                  { name: 'Cloud Providers', available: true, icon: Cloud, desc: 'fal.ai, HeyGen, etc.' },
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
                Available Models ({videoModels.length})
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {videoModels.slice(0, 10).map((model) => (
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
                {videoModels.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">No video models available</p>
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Results Modal */}
        {showResults && resultUrl && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowResults(false)}>
            <div className="bg-card rounded-xl border border-border max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between p-4 border-b border-border sticky top-0 bg-card/95 backdrop-blur z-10">
                <h2 className="text-lg font-semibold">Generation Complete</h2>
                <Button variant="ghost" size="icon" onClick={() => setShowResults(false)}>
                  <X className="size-5" />
                </Button>
              </div>
              <div className="p-4">
                <div className="aspect-video bg-muted rounded-lg overflow-hidden relative mb-4">
                  <video src={resultUrl} className="w-full h-full object-cover" controls playsInline />
                  {referenceImage && <span className="absolute top-2 right-2 badge badge-primary">Image-to-Video</span>}
                </div>
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Prompt</span>
                    <span className="text-sm font-mono truncate max-w-[200px]">{prompt}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Model</span>
                    <span className="text-sm font-medium">{model}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Runtime</span>
                    <span className="text-sm font-medium">{runtime}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Duration</span>
                    <span className="text-sm font-medium">{duration}s</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Aspect Ratio</span>
                    <span className="text-sm font-medium">{aspectRatio}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Pipeline</span>
                    <span className="text-sm font-medium">{pipeline}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="text-sm text-muted-foreground">Estimated Cost</span>
                    <span className="text-sm font-medium text-primary">$0.75</span>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 p-4 border-t border-border sticky bottom-0 bg-card/95 backdrop-blur z-10">
                  <Button variant="outline" onClick={() => handleGenerate()}>
                    <Sparkles className="size-4" />
                    Regenerate
                  </Button>
                  <Button onClick={() => { setShowResults(false); toast.success('Saved to history') }}>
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