import { useState, useEffect } from 'react'
import { ListTodo, Play, Pause, Square, X, RotateCcw, Download, Clock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { useToast, toast } from '../components/Toaster'

interface Job {
  id: string
  type: 'video' | 'image' | 'audio' | 'pipeline'
  status: 'pending' | 'queued' | 'running' | 'completed' | 'failed' | 'cancelled'
  progress: number
  stage: string
  detail: string
  route: string
  prompt: string
  model: string
  createdAt: string
  startedAt?: string
  completedAt?: string
  estimatedCost: number
  actualCost: number
  result?: any
  error?: string
}

const mockJobs: Job[] = [
  {
    id: '1',
    type: 'video',
    status: 'completed',
    progress: 100,
    stage: 'completed',
    detail: 'Video generated successfully',
    route: 'cloud:fal',
    prompt: 'A cinematic drone shot over a misty coastal city at golden hour',
    model: 'seedance_2_0',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    startedAt: new Date(Date.now() - 3500000).toISOString(),
    completedAt: new Date(Date.now() - 3400000).toISOString(),
    estimatedCost: 0.75,
    actualCost: 0.72,
    result: { url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' }
  },
  {
    id: '2',
    type: 'image',
    status: 'running',
    progress: 65,
    stage: 'Image Generation',
    detail: 'Generating with flux_1_1_pro',
    route: 'cloud:bfl',
    prompt: 'A futuristic cyberpunk cityscape at night, neon signs reflecting on wet streets',
    model: 'flux_1_1_pro',
    createdAt: new Date(Date.now() - 120000).toISOString(),
    startedAt: new Date(Date.now() - 100000).toISOString(),
    estimatedCost: 0.055,
    actualCost: 0,
  },
  {
    id: '3',
    type: 'video',
    status: 'queued',
    progress: 0,
    stage: 'Queued',
    detail: 'Waiting for available slot',
    route: 'cloud:heygen',
    prompt: 'Avatar spokesperson announcing product launch',
    model: 'heygen-video-agent',
    createdAt: new Date(Date.now() - 30000).toISOString(),
    estimatedCost: 1.50,
    actualCost: 0,
  },
  {
    id: '4',
    type: 'image',
    status: 'failed',
    progress: 0,
    stage: 'Failed',
    detail: 'API rate limit exceeded',
    route: 'cloud:fal',
    prompt: 'A beautiful sunset over mountains',
    model: 'flux_pro',
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    startedAt: new Date(Date.now() - 7100000).toISOString(),
    completedAt: new Date(Date.now() - 7000000).toISOString(),
    estimatedCost: 0.05,
    actualCost: 0,
    error: 'Rate limit exceeded. Please try again later.'
  },
]

const statusConfig: Record<Job['status'], { icon: any; color: string; label: string }> = {
  pending: { icon: Clock, color: 'text-muted-foreground', label: 'Pending' },
  queued: { icon: Clock, color: 'text-blue-500', label: 'Queued' },
  running: { icon: Loader2, color: 'text-primary', label: 'Running' },
  completed: { icon: CheckCircle, color: 'text-green-500', label: 'Completed' },
  failed: { icon: AlertCircle, color: 'text-red-500', label: 'Failed' },
  cancelled: { icon: Square, color: 'text-muted-foreground', label: 'Cancelled' },
}

const typeIcons: Record<Job['type'], any> = {
  video: 'Video',
  image: 'Image',
  audio: 'Music',
  pipeline: 'GitBranch',
}

export function JobQueue() {
  const { toast } = useToast()
  const [jobs, setJobs] = useState<Job[]>(mockJobs)
  const [filter, setFilter] = useState<'all' | 'active' | 'completed' | 'failed'>('all')
  const [autoRefresh, setAutoRefresh] = useState(true)

  // Auto-refresh running jobs
  useEffect(() => {
    if (!autoRefresh) return
    const interval = setInterval(() => {
      setJobs(prev => prev.map(job => {
        if (job.status === 'running') {
          // Simulate progress
          const newProgress = Math.min(100, job.progress + Math.random() * 10)
          if (newProgress >= 100) {
            return { ...job, status: 'completed', progress: 100, stage: 'completed', detail: 'Completed', completedAt: new Date().toISOString() }
          }
          return { ...job, progress: Math.round(newProgress) }
        }
        return job
      }))
    }, 3000)
    return () => clearInterval(interval)
  }, [autoRefresh])

  const filteredJobs = jobs.filter(job => {
    if (filter === 'all') return true
    if (filter === 'active') return ['pending', 'queued', 'running'].includes(job.status)
    if (filter === 'completed') return job.status === 'completed'
    if (filter === 'failed') return job.status === 'failed'
    return true
  })

  const handleCancel = (jobId: string) => {
    setJobs(prev => prev.map(job =>
      job.id === jobId && ['pending', 'queued', 'running'].includes(job.status)
        ? { ...job, status: 'cancelled', completedAt: new Date().toISOString() }
        : job
    ))
    toast.success('Job cancelled')
  }

  const handleRetry = (jobId: string) => {
    setJobs(prev => prev.map(job =>
      job.id === jobId && job.status === 'failed'
        ? { ...job, status: 'pending', progress: 0, stage: 'Queued', detail: 'Retrying...', error: undefined, createdAt: new Date().toISOString() }
        : job
    ))
    toast.info('Job queued for retry')
  }

  const handleDownload = (job: Job) => {
    if (job.result?.url) {
      const a = document.createElement('a')
      a.href = job.result.url
      a.download = `${job.type}-${job.id}.${job.type === 'video' ? 'mp4' : 'png'}`
      a.target = '_blank'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      toast.success('Download started')
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString()
  }

  const formatDuration = (start?: string, end?: string) => {
    if (!start) return '-'
    const startTime = new Date(start).getTime()
    const endTime = end ? new Date(end).getTime() : Date.now()
    const diff = endTime - startTime
    const seconds = Math.floor(diff / 1000)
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
            <ListTodo className="size-8 text-primary" />
            Job Queue
          </h1>
          <p className="text-muted-foreground mt-1">Monitor and manage generation jobs</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded border-border"
            />
            Auto-refresh
          </label>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total', count: jobs.length, color: 'text-primary' },
          { label: 'Running', count: jobs.filter(j => j.status === 'running').length, color: 'text-primary' },
          { label: 'Queued', count: jobs.filter(j => j.status === 'queued').length, color: 'text-blue-500' },
          { label: 'Completed', count: jobs.filter(j => j.status === 'completed').length, color: 'text-green-500' },
          { label: 'Failed', count: jobs.filter(j => j.status === 'failed').length, color: 'text-red-500' },
        ].map((stat) => (
          <Card key={stat.label} className="p-4 text-center">
            <p className="text-3xl font-bold" style={{ color: stat.color }}>{stat.count}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {['all', 'active', 'completed', 'failed'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === f
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Jobs Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Job</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Progress</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Model</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Route</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Created</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Duration</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Cost</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center">
                    <ListTodo className="size-16 mx-auto text-muted-foreground/50 mb-4" />
                    <p className="text-muted-foreground">No jobs found</p>
                  </td>
                </tr>
              ) : (
                filteredJobs.map((job) => {
                  const config = statusConfig[job.status]
                  const StatusIcon = config.icon

                  return (
                    <tr key={job.id} className="hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-mono text-sm text-foreground">{job.id.slice(0, 8)}...</p>
                          <p className="text-xs text-muted-foreground truncate max-w-xs">{job.prompt}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="secondary" className="text-xs">
                          {typeIcons[job.type] && <typeIcons[job.type] className="size-3 me-1" />}
                          {job.type.charAt(0).toUpperCase() + job.type.slice(1)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <StatusIcon className={`size-4 ${config.color}`} />
                          <span style={{ color: config.color }}>{config.label}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="w-32">
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all duration-300"
                              style={{ width: `${job.progress}%` }}
                            />
                          </div>
                          <p className="text-xs text-right text-muted-foreground mt-1">{job.progress}%</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm font-mono text-muted-foreground truncate max-w-[120px]">{job.model}</span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="secondary" className="text-xs">{job.route}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{formatTime(job.createdAt)}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{formatDuration(job.startedAt, job.completedAt)}</td>
                      <td className="px-4 py-3">
                        <span className="text-sm font-medium">
                          ${job.actualCost > 0 ? job.actualCost.toFixed(3) : '~' + job.estimatedCost.toFixed(3)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          {job.result?.url && (
                            <Button variant="ghost" size="icon" onClick={() => handleDownload(job)} title="Download">
                              <Download className="size-4" />
                            </Button>
                          )}
                          {['pending', 'queued', 'running'].includes(job.status) && (
                            <Button variant="ghost" size="icon" onClick={() => handleCancel(job.id)} title="Cancel" className="text-destructive hover:text-destructive">
                              <X className="size-4" />
                            </Button>
                          )}
                          {job.status === 'failed' && (
                            <Button variant="ghost" size="icon" onClick={() => handleRetry(job.id)} title="Retry">
                              <RotateCcw className="size-4" />
                            </Button>
                          )}
                          {job.status === 'completed' && (
                            <Button variant="ghost" size="icon" title="View Details">
                              <RotateCcw className="size-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Job Details Modal */}
      {jobs.find(j => j.status === 'running') && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-card rounded-xl border border-border max-w-md w-full" style={{ maxHeight: '80vh', overflow: 'auto' }}>
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="text-lg font-semibold">Running Job Details</h2>
            </div>
            <div className="p-4 space-y-4">
              {jobs.filter(j => j.status === 'running').map(job => (
                <div key={job.id} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Progress</span>
                    <span className="font-medium">{job.progress}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-300"
                      style={{ width: `${job.progress}%` }}
                    />
                  </div>
                  <div className="text-sm text-muted-foreground">{job.stage}: {job.detail}</div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Model: {job.model}</span>
                    <span>Route: {job.route}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Elapsed: {formatDuration(job.startedAt)}</span>
                    <span>Cost: ${job.actualCost.toFixed(3)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Need to import missing icons
