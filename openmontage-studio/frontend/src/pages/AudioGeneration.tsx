import { useState } from 'react'
import { Music, Mic, Sparkles, Download, Volume2, Zap, CPU, Cloud, CheckCircle, X } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { useToast, toast } from '../components/Toaster'
import { useModelLibrary } from '../hooks/useModelLibrary'
import { useConnection } from '../hooks/useConnection'

const voiceOptions = [
  { value: 'alloy', label: 'Alloy (Neutral)' },
  { value: 'echo', label: 'Echo (Male)' },
  { value: 'fable', label: 'Fable (British)' },
  { value: 'onyx', label: 'Onyx (Deep Male)' },
  { value: 'nova', label: 'Nova (Female)' },
  { value: 'shimmer', label: 'Shimmer (Soft Female)' },
]

const musicGenres = [
  'ambient', 'electronic', 'classical', 'jazz', 'rock', 'pop', 'hip-hop', 'cinematic', 'lo-fi', 'corporate'
]

const musicMoods = [
  'calm', 'energetic', 'melancholic', 'uplifting', 'dark', 'peaceful', 'intense', 'romantic', 'mysterious', 'heroic'
]

export function AudioGeneration() {
  const { toast } = useToast()
  const { models } = useModelLibrary()
  const { browserCapabilities } = useConnection()

  const [tab, setTab] = useState<'tts' | 'music'>('tts')

  // TTS State
  const [ttsText, setTtsText] = useState('')
  const [ttsVoice, setTtsVoice] = useState('alloy')
  const [ttsModel, setTtsModel] = useState('tts-1')
  const [ttsSpeed, setTtsSpeed] = useState(1.0)
  const [ttsFormat, setTtsFormat] = useState('mp3')

  // Music State
  const [musicPrompt, setMusicPrompt] = useState('')
  const [musicDuration, setMusicDuration] = useState(30)
  const [musicGenre, setMusicGenre] = useState('ambient')
  const [musicMood, setMusicMood] = useState('calm')
  const [musicBpm, setMusicBpm] = useState(120)
  const [musicInstrumental, setMusicInstrumental] = useState(true)

  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [stage, setStage] = useState('')
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [showResults, setShowResults] = useState(false)

  const audioModels = models.filter(m => m.tasks.includes('text_to_audio') || m.tasks.includes('music_generation'))

  const handleTtsGenerate = async () => {
    if (!ttsText.trim()) {
      toast.warning('Please enter text to synthesize')
      return
    }

    setIsGenerating(true)
    setProgress(0)
    setAudioUrl(null)
    setShowResults(false)

    const stages = [
      { stage: 'Text Processing', detail: 'Preparing text for synthesis', progress: 30 },
      { stage: 'Voice Synthesis', detail: `Generating with ${ttsVoice} voice`, progress: 70 },
      { stage: 'Audio Encoding', detail: `Encoding as ${ttsFormat.toUpperCase()}`, progress: 90 },
    ]

    for (const s of stages) {
      setStage(s.stage)
      setProgress(s.progress)
      await new Promise(r => setTimeout(r, 500 + Math.random() * 300))
    }

    setProgress(100)
    setStage('Complete')
    setAudioUrl('https://example.com/tts-output.mp3') // Mock URL
    setShowResults(true)
    setIsGenerating(false)
    toast.success('Speech generated successfully!')
  }

  const handleMusicGenerate = async () => {
    if (!musicPrompt.trim()) {
      toast.warning('Please describe the music you want')
      return
    }

    setIsGenerating(true)
    setProgress(0)
    setAudioUrl(null)
    setShowResults(false)

    const stages = [
      { stage: 'Composition', detail: 'Creating musical structure', progress: 30 },
      { stage: 'Arrangement', detail: `Arranging ${musicGenre} style`, progress: 60 },
      { stage: 'Rendering', detail: 'Synthesizing audio', progress: 85 },
    ]

    for (const s of stages) {
      setStage(s.stage)
      setProgress(s.progress)
      await new Promise(r => setTimeout(r, 800 + Math.random() * 400))
    }

    setProgress(100)
    setStage('Complete')
    setAudioUrl('https://example.com/music-output.mp3') // Mock URL
    setShowResults(true)
    setIsGenerating(false)
    toast.success('Music generated successfully!')
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight flex items-center gap-2">
              <Music className="size-8 text-primary" />
              Audio Generation
            </h1>
            <p className="text-muted-foreground mt-1">Create speech and music with AI</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 bg-muted/50 rounded-lg p-1">
          <button
            onClick={() => setTab('tts')}
            className={`tab-btn ${tab === 'tts' ? 'tab-btn-active' : 'tab-btn-inactive'}`}
          >
            <Mic className="size-4 me-2" />
            Text-to-Speech
          </button>
          <button
            onClick={() => setTab('music')}
            className={`tab-btn ${tab === 'music' ? 'tab-btn-active' : 'tab-btn-inactive'}`}
          >
            <Music className="size-4 me-2" />
            Music Generation
          </button>
        </div>

        {tab === 'tts' && (
          <TTSForm
            text={ttsText}
            setText={setTtsText}
            voice={ttsVoice}
            setVoice={setTtsVoice}
            model={ttsModel}
            setModel={setTtsModel}
            speed={ttsSpeed}
            setSpeed={setTtsSpeed}
            format={ttsFormat}
            setFormat={setTtsFormat}
            isGenerating={isGenerating}
            progress={progress}
            stage={stage}
            onGenerate={handleTtsGenerate}
            audioUrl={audioUrl}
            showResults={showResults}
            setShowResults={setShowResults}
          />
        )}

        {tab === 'music' && (
          <MusicForm
            prompt={musicPrompt}
            setPrompt={setMusicPrompt}
            duration={musicDuration}
            setDuration={setMusicDuration}
            genre={musicGenre}
            setGenre={setMusicGenre}
            mood={musicMood}
            setMood={setMusicMood}
            bpm={musicBpm}
            setBpm={setMusicBpm}
            instrumental={musicInstrumental}
            setInstrumental={setMusicInstrumental}
            isGenerating={isGenerating}
            progress={progress}
            stage={stage}
            onGenerate={handleMusicGenerate}
            audioUrl={audioUrl}
            showResults={showResults}
            setShowResults={setShowResults}
          />
        )}

        {/* Sidebar - Capabilities */}
        <div className="lg:hidden">
          <Card className="p-4">
            <h3 className="font-medium mb-4 flex items-center gap-2">
              <Music className="size-5 text-primary" />
              Execution Routes
            </h3>
            <div className="space-y-3">
              {[
                { name: 'Browser WebGPU', available: browserCapabilities.webgpu, icon: Zap },
                { name: 'WebAssembly SIMD', available: browserCapabilities.wasmSimd, icon: CPU },
                { name: 'Cloud Providers', available: true, icon: Cloud },
              ].map((cap) => (
                <div key={cap.name} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    <cap.icon className={`size-4 ${cap.available ? 'text-green-500' : 'text-muted-foreground'}`} />
                    <span className="text-sm">{cap.name}</span>
                  </div>
                  <Badge variant={cap.available ? 'success' : 'secondary'} className="text-xs">
                    {cap.available ? 'Ready' : 'Unavailable'}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

function TTSForm({ text, setText, voice, setVoice, model, setModel, speed, setSpeed, format, setFormat, isGenerating, progress, stage, onGenerate, audioUrl, showResults, setShowResults }: any) {
  return (
    <div className="space-y-6">
      <Card className="p-6">
        <label htmlFor="tts-text" className="label block mb-3">Text to synthesize</label>
        <textarea
          id="tts-text"
          className="textarea"
          placeholder="Enter the text you want to convert to speech..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
        />
      </Card>

      <Card className="p-6">
        <h3 className="font-medium mb-4 flex items-center gap-2">
          <SlidersHorizontal className="size-5 text-primary" />
          Voice Settings
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="tts-voice" className="label block mb-1">Voice</label>
            <Select
              id="tts-voice"
              value={voice}
              onChange={(e) => setVoice(e.target.value)}
              options={voiceOptions}
            />
          </div>
          <div>
            <label htmlFor="tts-model" className="label block mb-1">Model</label>
            <Select
              id="tts-model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              options={[
                { value: 'tts-1', label: 'TTS-1 (Standard)' },
                { value: 'tts-1-hd', label: 'TTS-1 HD (High Quality)' },
              ]}
            />
          </div>
          <div>
            <label htmlFor="tts-speed" className="label block mb-1">Speed: {speed.toFixed(1)}x</label>
            <input
              id="tts-speed"
              type="range"
              min="0.25"
              max="4.0"
              step="0.05"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full h-2 bg-muted rounded-lg appearance-none accent-primary"
            />
          </div>
          <div>
            <label htmlFor="tts-format" className="label block mb-1">Format</label>
            <Select
              id="tts-format"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              options={[
                { value: 'mp3', label: 'MP3' },
                { value: 'opus', label: 'Opus' },
                { value: 'aac', label: 'AAC' },
                { value: 'flac', label: 'FLAC' },
              ]}
            />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <Button
          size="lg"
          className="w-full"
          onClick={onGenerate}
          disabled={isGenerating || !text.trim()}
          startIcon={<Sparkles className="size-5" />}
        >
          {isGenerating ? 'Generating...' : 'Generate Speech'}
        </Button>
        {isGenerating && (
          <div className="mt-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="w-10 text-right">{progress}%</span>
            </div>
            <p className="text-sm text-muted-foreground">{stage}</p>
          </div>
        )}
      </Card>

      {showResults && audioUrl && (
        <Card className="p-6">
          <h3 className="font-medium mb-4">Generated Audio</h3>
          <audio src={audioUrl} controls className="w-full" />
          <div className="flex items-center justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => { /* regenerate */ }}>
              <Sparkles className="size-4" />
              Regenerate
            </Button>
            <Button onClick={() => { setShowResults(false); toast.success('Saved to history') }}>
              Save to History
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}

function MusicForm({ prompt, setPrompt, duration, setDuration, genre, setGenre, mood, setMood, bpm, setBpm, instrumental, setInstrumental, isGenerating, progress, stage, onGenerate, audioUrl, showResults, setShowResults }: any) {
  return (
    <div className="space-y-6">
      <Card className="p-6">
        <label htmlFor="music-prompt" className="label block mb-3">Describe your music</label>
        <textarea
          id="music-prompt"
          className="textarea"
          placeholder="A calm ambient track with soft piano and gentle pads, perfect for meditation or focus work"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={4}
        />
        <p className="text-xs text-muted-foreground mt-2">Describe genre, instruments, mood, tempo, and structure</p>
      </Card>

      <Card className="p-6">
        <h3 className="font-medium mb-4 flex items-center gap-2">
          <SlidersHorizontal className="size-5 text-primary" />
          Music Parameters
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="music-duration" className="label block mb-1">Duration (seconds)</label>
            <Input
              id="music-duration"
              type="number"
              min="10"
              max="300"
              value={duration}
              onChange={(e) => setDuration(Math.max(10, Math.min(300, parseInt(e.target.value) || 30)))}
            />
          </div>
          <div>
            <label htmlFor="music-genre" className="label block mb-1">Genre</label>
            <Select
              id="music-genre"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              options={musicGenres.map(g => ({ value: g, label: g.charAt(0).toUpperCase() + g.slice(1) }))}
            />
          </div>
          <div>
            <label htmlFor="music-mood" className="label block mb-1">Mood</label>
            <Select
              id="music-mood"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              options={musicMoods.map(m => ({ value: m, label: m.charAt(0).toUpperCase() + m.slice(1) }))}
            />
          </div>
          <div>
            <label htmlFor="music-bpm" className="label block mb-1">BPM: {bpm}</label>
            <input
              id="music-bpm"
              type="range"
              min="60"
              max="180"
              step="1"
              value={bpm}
              onChange={(e) => setBpm(parseInt(e.target.value))}
              className="w-full h-2 bg-muted rounded-lg appearance-none accent-primary"
            />
          </div>
          <div className="sm:col-span-2 flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={instrumental}
                onChange={(e) => setInstrumental(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-muted peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              <span className="text-sm font-medium">Instrumental (no vocals)</span>
            </label>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <Button
          size="lg"
          className="w-full"
          onClick={onGenerate}
          disabled={isGenerating || !prompt.trim()}
          startIcon={<Sparkles className="size-5" />}
        >
          {isGenerating ? 'Generating...' : 'Generate Music'}
        </Button>
        {isGenerating && (
          <div className="mt-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="w-10 text-right">{progress}%</span>
            </div>
            <p className="text-sm text-muted-foreground">{stage}</p>
          </div>
        )}
      </Card>

      {showResults && audioUrl && (
        <Card className="p-6">
          <h3 className="font-medium mb-4">Generated Music</h3>
          <audio src={audioUrl} controls className="w-full" />
          <div className="flex items-center justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => onGenerate()}>
              <Sparkles className="size-4" />
              Regenerate
            </Button>
            <Button onClick={() => { setShowResults(false); toast.success('Saved to history') }}>
              Save to History
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}

// Need to import missing icons
import { SlidersHorizontal } from 'lucide-react'
const voiceOptions = [
  { value: 'alloy', label: 'Alloy (Neutral)' },
  { value: 'echo', label: 'Echo (Male)' },
  { value: 'fable', label: 'Fable (British)' },
  { value: 'onyx', label: 'Onyx (Deep Male)' },
  { value: 'nova', label: 'Nova (Female)' },
  { value: 'shimmer', label: 'Shimmer (Soft Female)' },
]

const musicGenres = [
  'ambient', 'electronic', 'classical', 'jazz', 'rock', 'pop', 'hip-hop', 'cinematic', 'lo-fi', 'corporate'
]

const musicMoods = [
  'calm', 'energetic', 'melancholic', 'uplifting', 'dark', 'peaceful', 'intense', 'romantic', 'mysterious', 'heroic'
]