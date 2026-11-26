import { useState, useMemo } from 'react'
import { History, Video, Image, Music, Download, RotateCcw, Trash2, Search, Filter, Calendar, Clock } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { useToast, toast } from '../components/Toaster'

interface HistoryItem {
  id: string
  type: 'video' | 'image' | 'audio'
  prompt: string
  model: string
  route: string
  url: string
  thumbnail?: string
  createdAt: string
  duration?: number
  aspectRatio?: string
  cost: number
}

const mockHistory: HistoryItem[] = [
  {
    id: '1',
    type: 'video',
    prompt: 'A cinematic drone shot over a misty coastal city at golden hour, waves crashing against cliffs, volumetric lighting, 4K',
    model: 'seedance_2_0',
    route: 'cloud:fal',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnail: 'https://via.placeholder.com/320x180',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    duration: 10,
    aspectRatio: '16:9',
    cost: 0.72,
  },
  {
    id: '2',
    type: 'image',
    prompt: 'A futuristic cyberpunk cityscape at night, neon signs reflecting on wet streets, volumetric fog, cinematic lighting, highly detailed, 8K',
    model: 'flux_1_1_pro',
    route: 'cloud:bfl',
    url: 'https://picsum.photos/seed/123/1024/1024',
    thumbnail: 'https://picsum.photos/seed/123/320/180',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    aspectRatio: '16:9',
    cost: 0.055,
  },
  {
    id: '3',
    type: 'video',
    prompt: 'An animated explainer about how CRISPR gene editing works, clean motion graphics, educational style',
    model: 'heygen-video-agent',
    route: 'cloud:heygen',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnail: 'https://via.placeholder.com/320x180',
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    duration: 60,
    aspectRatio: '16:9',
    cost: 1.20,
  },
  {
    id: '4',
    type: 'image',
    prompt: 'A minimalist product shot of a wireless earbuds case, studio lighting, clean background, commercial photography',
    model: 'recraft_v3',
    route: 'cloud:recraft',
    url: 'https://picsum.photos/seed/456/1024/1024',
    thumbnail: 'https://picsum.photos/seed/456/320/180',
    createdAt: new Date(Date.now() - 345600000).toISOString(),
    aspectRatio: '1:1',
    cost: 0.04,
  },
  {
    id: '5',
    type: 'audio',
    prompt: 'A calm ambient track with soft piano and gentle pads, perfect for meditation or focus work',
    model: 'tts-1-hd',
    route: 'cloud:openai',
    url: 'https://example.com/audio.mp3',
    createdAt: new Date(Date.now() - 432000000).toISOString(),
    duration: 30,
    cost: 0.015,
  },
]

const typeIcons = {
  video: Video,
  image: Image,
  audio: Music,
}

export function History() {
  const { toast } = useToast()
  const [history, setHistory] = useState<HistoryItem[]>(mockHistory)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | 'video' | 'image' | 'audio'>('all')
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'cost'>('newest')

  const filteredHistory = useMemo(() => {
    return history
      .filter(item => {
        if (typeFilter !== 'all' && item.type !== typeFilter) return false
        if (search && !item.prompt.toLowerCase().includes(search.toLowerCase()) &&
            !item.model.toLowerCase().includes(search.toLowerCase())) {
          return false
        }
        return true
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        if (sortBy === 'cost') return b.cost - a.cost
        return 0
      })
  }, [history, search, typeFilter, sortBy])

  const handleDownload = (item: HistoryItem) => {
    const a = document.createElement('a')
    a.href = item.url
    a.download = `${item.type}-${item.id}.${item.type === 'video' ? 'mp4' : item.type === 'audio' ? 'mp3' : 'png'}`
    a.target = '_blank'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    toast.success('Download started')
  }

  const handleRegenerate = (item: HistoryItem) => {
    // Navigate to appropriate generation page with pre-filled prompt
    const routes: Record<string, string> = {
      video: '/generate/video',
      image: '/generate/image',
      audio: '/generate/audio',
    }
    window.location.href = routes[item.type] + `?prompt=${encodeURIComponent(item.prompt)}`
  }

  const handleDelete = (id: string) => {
    if (confirm('Delete this item from history?')) {
      setHistory(prev => prev.filter(item => item.id !== id))
      toast.success('Removed from history')
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()

    if (diff < 60000) return 'Just now'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`

    return date.toLocaleDateString()
  }

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '-'
    if (seconds < 60) return `${seconds}s`
    const minutes = Math.floor(seconds / 60)
    return `${minutes}m ${seconds % 60}s`
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight flex items-center gap-2">
            <History className="size-8 text-primary" />
            Generation History
          </h1>
          <p className="text-muted-foreground mt-1">Your past video, image, and audio generations</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{history.length} items</span>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search history..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              options={[
                { value: 'all', label: 'All Types' },
                { value: 'video', label: 'Video' },
                { value: 'image', label: 'Image' },
                { value: 'audio', label: 'Audio' },
              ]}
              placeholder="Type"
            />
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              options={[
                { value: 'newest', label: 'Newest First' },
                { value: 'oldest', label: 'Oldest First' },
                { value: 'cost', label: 'Highest Cost' },
              ]}
              placeholder="Sort"
            />
          </div>
        </div>
      </Card>

      {/* History Grid */}
      {filteredHistory.length === 0 ? (
        <Card className="p-12 text-center">
          <History className="size-16 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium mb-2">No generations found</h3>
          <p className="text-muted-foreground mb-4">
            {search ? 'Try adjusting your search or filters' : 'Start creating to see your history here'}
          </p>
          {!search && (
            <div className="flex justify-center gap-2">
              <Button asChild><a href="/generate/video">Generate Video</a></Button>
              <Button variant="outline" asChild><a href="/generate/image">Generate Image</a></Button>
              <Button variant="outline" asChild><a href="/generate/audio">Generate Audio</a></Button>
            </div>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredHistory.map((item) => (
            <HistoryCard
              key={item.id}
              item={item}
              onDownload={() => handleDownload(item)}
              onRegenerate={() => handleRegenerate(item)}
              onDelete={() => handleDelete(item.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function HistoryCard({ item, onDownload, onRegenerate, onDelete }: {
  item: HistoryItem
  onDownload: () => void
  onRegenerate: () => void
  onDelete: () => void
}) {
  const TypeIcon = typeIcons[item.type]
  const hasThumbnail = item.thumbnail || (item.type !== 'audio')

  return (
    <Card className="p-0 overflow-hidden h-full flex flex-col">
      {/* Thumbnail/Preview */}
      <div className="relative aspect-video bg-muted overflow-hidden">
        {hasThumbnail ? (
          <img
            src={item.thumbnail || `https://via.placeholder.com/320x180`}
            alt={item.prompt.slice(0, 50)}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted">
            <TypeIcon className="size-12 text-muted-foreground/50" />
          </div>
        )}
        <div className="absolute top-2 right-2 flex gap-1">
          <Badge variant="secondary" className="text-xs">
            {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
          </Badge>
          {item.type === 'video' && item.duration && (
            <Badge variant="secondary" className="text-xs">
              {formatDuration(item.duration)}
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <p className="text-sm text-foreground line-clamp-2 mb-3">{item.prompt}</p>

        <div className="flex flex-wrap gap-1 mb-3">
          <Badge variant="secondary" className="text-xs">{item.model}</Badge>
          <Badge variant="secondary" className="text-xs">{item.route}</Badge>
          {item.aspectRatio && (
            <Badge variant="secondary" className="text-xs">{item.aspectRatio}</Badge>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
          <span>{formatDate(item.createdAt)}</span>
          <span>${item.cost.toFixed(3)}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-auto pt-3 border-t border-border">
          <Button variant="outline" size="sm" className="flex-1" onClick={onRegenerate}>
            <RotateCcw className="size-3 me-1" />
            Regenerate
          </Button>
          <Button variant="ghost" size="sm" onClick={onDownload}>
            <Download className="size-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onDelete} className="text-destructive hover:text-destructive">
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
    </Card>
  )
}

function formatDate(dateString: string) {
  const date = new Date(dateString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`

  return date.toLocaleDateString()
}

function formatDuration(seconds?: number) {
  if (!seconds) return '-'
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  return `${minutes}m ${seconds % 60}s`
}

const typeIcons = {
  video: Video,
  image: Image,
  audio: Music,
}