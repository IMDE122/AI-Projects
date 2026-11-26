import { useState, useMemo } from 'react'
import { FolderOpen, Image, Video, Music, File, Download, Trash2, Search, Grid, List, Filter, Upload, RotateCcw } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { useToast, toast } from '../components/Toaster'

interface Asset {
  id: string
  name: string
  type: 'video' | 'image' | 'audio' | 'document'
  url: string
  thumbnail?: string
  size: number
  mimeType: string
  createdAt: string
  tags: string[]
  source: 'generation' | 'upload' | 'import'
}

const mockAssets: Asset[] = [
  {
    id: '1',
    name: 'Coastal City Drone Shot.mp4',
    type: 'video',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnail: 'https://via.placeholder.com/320x180',
    size: 52 * 1024 * 1024,
    mimeType: 'video/mp4',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    tags: ['drone', 'coastal', 'golden-hour'],
    source: 'generation',
  },
  {
    id: '2',
    name: 'Cyberpunk Cityscape.png',
    type: 'image',
    url: 'https://picsum.photos/seed/123/1024/1024',
    thumbnail: 'https://picsum.photos/seed/123/320/180',
    size: 3.2 * 1024 * 1024,
    mimeType: 'image/png',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    tags: ['cyberpunk', 'neon', 'night'],
    source: 'generation',
  },
  {
    id: '3',
    name: 'Ambient Meditation Track.mp3',
    type: 'audio',
    url: 'https://example.com/audio.mp3',
    size: 5.1 * 1024 * 1024,
    mimeType: 'audio/mpeg',
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    tags: ['ambient', 'meditation', 'piano'],
    source: 'generation',
  },
  {
    id: '4',
    name: 'Product Shot Earbuds.png',
    type: 'image',
    url: 'https://picsum.photos/seed/456/1024/1024',
    thumbnail: 'https://picsum.photos/seed/456/320/180',
    size: 2.8 * 1024 * 1024,
    mimeType: 'image/png',
    createdAt: new Date(Date.now() - 345600000).toISOString(),
    tags: ['product', 'earbuds', 'studio'],
    source: 'upload',
  },
]

const typeIcons = {
  video: Video,
  image: Image,
  audio: Music,
  document: File,
}

export function AssetLibrary() {
  const { toast } = useToast()
  const [assets, setAssets] = useState<Asset[]>(mockAssets)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | 'video' | 'image' | 'audio' | 'document'>('all')
  const [sourceFilter, setSourceFilter] = useState<'all' | 'generation' | 'upload' | 'import'>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedAssets, setSelectedAssets] = useState<string[]>([])

  const filteredAssets = useMemo(() => {
    return assets
      .filter(asset => {
        if (typeFilter !== 'all' && asset.type !== typeFilter) return false
        if (sourceFilter !== 'all' && asset.source !== sourceFilter) return false
        if (search && !asset.name.toLowerCase().includes(search.toLowerCase()) &&
            !asset.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()))) {
          return false
        }
        return true
      })
  }, [assets, search, typeFilter, sourceFilter])

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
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

  const handleDownload = (asset: Asset) => {
    const a = document.createElement('a')
    a.href = asset.url
    a.download = asset.name
    a.target = '_blank'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    toast.success('Download started')
  }

  const handleDelete = (id: string) => {
    if (confirm('Delete this asset?')) {
      setAssets(prev => prev.filter(a => a.id !== id))
      toast.success('Asset deleted')
    }
  }

  const handleBulkDelete = () => {
    if (selectedAssets.length === 0) return
    if (confirm(`Delete ${selectedAssets.length} selected assets?`)) {
      setAssets(prev => prev.filter(a => !selectedAssets.includes(a.id)))
      setSelectedAssets([])
      toast.success(`${selectedAssets.length} assets deleted`)
    }
  }

  const handleSelectAll = () => {
    if (selectedAssets.length === filteredAssets.length) {
      setSelectedAssets([])
    } else {
      setSelectedAssets(filteredAssets.map(a => a.id))
    }
  }

  const toggleSelect = (id: string) => {
    setSelectedAssets(prev =>
      prev.includes(id)
        ? prev.filter(x => x !== id)
        : [...prev, id]
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight flex items-center gap-2">
            <FolderOpen className="size-8 text-primary" />
            Asset Library
          </h1>
          <p className="text-muted-foreground mt-1">Manage your generated and uploaded media assets</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" startIcon={<Upload className="size-4" />}>
            Upload Assets
          </Button>
          <Button startIcon={<RotateCcw className="size-4" />}>
            Refresh
          </Button>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedAssets.length > 0 && (
        <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg flex items-center justify-between">
          <span className="text-sm font-medium">{selectedAssets.length} selected</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleBulkDelete} className="text-destructive hover:text-destructive">
              <Trash2 className="size-3 me-1" />
              Delete
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setSelectedAssets([])}>
              Clear Selection
            </Button>
          </div>
        </div>
      )}

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search assets..."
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
                { value: 'document', label: 'Document' },
              ]}
              placeholder="Type"
            />
            <Select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as any)}
              options={[
                { value: 'all', label: 'All Sources' },
                { value: 'generation', label: 'Generated' },
                { value: 'upload', label: 'Uploaded' },
                { value: 'import', label: 'Imported' },
              ]}
              placeholder="Source"
            />
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <Button
              variant={viewMode === 'grid' ? 'primary' : 'outline'}
              size="icon"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
            >
              <Grid className="size-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'primary' : 'outline'}
              size="icon"
              onClick={() => setViewMode('list')}
              aria-label="List view"
            >
              <List className="size-4" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Asset Grid/List */}
      {filteredAssets.length === 0 ? (
        <Card className="p-12 text-center">
          <FolderOpen className="size-16 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium mb-2">No assets found</h3>
          <p className="text-muted-foreground mb-4">
            {search ? 'Try adjusting your search or filters' : 'Upload or generate assets to see them here'}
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
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredAssets.map((asset) => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  selected={selectedAssets.includes(asset.id)}
                  onToggleSelect={() => toggleSelect(asset.id)}
                  onDownload={() => handleDownload(asset)}
                  onDelete={() => handleDelete(asset.id)}
                />
              ))}
            </div>
          ) : (
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3 text-left w-10">
                        <input
                          type="checkbox"
                          checked={selectedAssets.length === filteredAssets.length && filteredAssets.length > 0}
                          onChange={handleSelectAll}
                          className="rounded border-border"
                        />
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Preview</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Name</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Type</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Size</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Source</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Created</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredAssets.map((asset) => (
                      <tr key={asset.id} className="hover:bg-muted/50 transition-colors">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedAssets.includes(asset.id)}
                            onChange={() => toggleSelect(asset.id)}
                            className="rounded border-border"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${asset.type === 'video' ? 'bg-primary/10' : asset.type === 'image' ? 'bg-green-500/10' : 'bg-blue-500/10'}`}>
                              <typeIcons[asset.type] className={`size-5 ${asset.type === 'video' ? 'text-primary' : asset.type === 'image' ? 'text-green-500' : 'text-blue-500'}`} />
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium truncate max-w-[200px]">{asset.name}</p>
                          <p className="text-xs text-muted-foreground">{asset.tags.slice(0, 3).join(', ')}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="secondary" className="text-xs">
                            {asset.type.charAt(0).toUpperCase() + asset.type.slice(1)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{formatFileSize(asset.size)}</td>
                        <td className="px-4 py-3">
                          <Badge variant={asset.source === 'generation' ? 'primary' : asset.source === 'upload' ? 'success' : 'secondary'} className="text-xs">
                            {asset.source.charAt(0).toUpperCase() + asset.source.slice(1)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{formatDate(asset.createdAt)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" onClick={() => handleDownload(asset)}>
                              <Download className="size-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(asset.id)} className="text-destructive hover:text-destructive">
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  )
}

function AssetCard({ asset, selected, onToggleSelect, onDownload, onDelete }: any) {
  const TypeIcon = typeIcons[asset.type]
  const hasThumbnail = asset.thumbnail || asset.type !== 'audio'

  return (
    <Card className={`p-0 overflow-hidden h-full flex flex-col ${selected ? 'ring-2 ring-primary' : ''}`} onClick={onToggleSelect}>
      {/* Thumbnail/Preview */}
      <div className="relative aspect-video bg-muted overflow-hidden">
        {hasThumbnail ? (
          <img
            src={asset.thumbnail || `https://via.placeholder.com/320x180`}
            alt={asset.name}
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
            {asset.type.charAt(0).toUpperCase() + asset.type.slice(1)}
          </Badge>
        </div>
        {selected && (
          <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
            <CheckCircle className="size-8 text-primary" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3 flex-1 flex flex-col">
        <p className="text-sm font-medium line-clamp-1 mb-2">{asset.name}</p>

        <div className="flex flex-wrap gap-1 mb-3">
          {asset.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
          ))}
          {asset.tags.length > 3 && (
            <Badge variant="secondary" className="text-xs">+{asset.tags.length - 3} more</Badge>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
          <span>{formatFileSize(asset.size)}</span>
          <Badge variant={asset.source === 'generation' ? 'primary' : asset.source === 'upload' ? 'success' : 'secondary'} className="text-xs">
            {asset.source.charAt(0).toUpperCase() + asset.source.slice(1)}
          </Badge>
        </div>

        <div className="mt-auto pt-2 border-t border-border flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={(e) => { e.stopPropagation(); onDownload(); }}>
            <Download className="size-3 me-1" />
            Download
          </Button>
          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onDelete(); }} className="text-destructive hover:text-destructive">
            <Trash2 className="size-3" />
          </Button>
        </div>
      </div>
    </Card>
  )
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`
  return date.toLocaleDateString()
}

