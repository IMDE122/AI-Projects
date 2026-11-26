import { useEffect, useState, useRef } from 'react'
import { Card } from './ui/Card'
import { Badge } from './ui/Badge'
import { Cpu, HardDrive, MemoryStick, Activity, TrendingUp, AlertTriangle } from 'lucide-react'
import { getMemoryInfo, formatBytes, measureWebVitals, WebVitals } from '../utils/performance'

interface PerformanceMetrics {
  memory: {
    used: number
    total: number
    limit: number
    percentage: number
  } | null
  vitals: WebVitals
  fps: number
  renderTime: number
}

export function PerformanceMonitor() {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    memory: null,
    vitals: {},
    fps: 0,
    renderTime: 0,
  })
  const [isVisible, setIsVisible] = useState(false)
  const frameCountRef = useRef(0)
  const lastTimeRef = useRef(performance.now())

  useEffect(() => {
    // FPS monitoring
    const measureFPS = () => {
      frameCountRef.current++
      const now = performance.now()
      const elapsed = now - lastTimeRef.current

      if (elapsed >= 1000) {
        const fps = Math.round((frameCountRef.current * 1000) / elapsed)
        setMetrics(prev => ({ ...prev, fps }))
        frameCountRef.current = 0
        lastTimeRef.current = now
      }

      requestAnimationFrame(measureFPS)
    }

    requestAnimationFrame(measureFPS)

    // Memory monitoring
    const memoryInterval = setInterval(() => {
      const mem = getMemoryInfo()
      if (mem) {
        setMetrics(prev => ({
          ...prev,
          memory: {
            used: mem.usedJSHeapSize,
            total: mem.totalJSHeapSize,
            limit: mem.jsHeapSizeLimit,
            percentage: mem.usedPercentage,
          }
        }))
      }
    }, 2000)

    // Web Vitals
    measureWebVitals().then(vitals => {
      setMetrics(prev => ({ ...prev, vitals }))
    })

    return () => {
      clearInterval(memoryInterval)
    }
  }, [])

  const toggleVisibility = () => setIsVisible(!isVisible)

  if (!isVisible) {
    return (
      <button
        onClick={toggleVisibility}
        className="fixed bottom-4 left-4 z-50 p-2 rounded-lg bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-colors"
        aria-label="Show performance monitor"
      >
        <Activity className="size-5" />
      </button>
    )
  }

  const { memory, vitals, fps } = metrics
  const memoryStatus = memory?.percentage ?
    (memory.percentage > 80 ? 'critical' : memory.percentage > 60 ? 'warning' : 'good')
    : 'unknown'

  return (
    <div className="fixed bottom-4 left-4 z-50 w-80">
      <Card className="p-4 overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium flex items-center gap-2">
            <Cpu className="size-4" />
            Performance Monitor
          </h3>
          <button
            onClick={toggleVisibility}
            className="text-muted-foreground hover:text-foreground"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3 text-sm">
          {/* FPS */}
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">FPS</span>
            <Badge variant={fps >= 55 ? 'success' : fps >= 30 ? 'warning' : 'destructive'}>
              {fps}
            </Badge>
          </div>

          {/* Memory */}
          {memory && (
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Memory</span>
                <Badge variant={
                  memoryStatus === 'critical' ? 'destructive' :
                  memoryStatus === 'warning' ? 'warning' : 'success'
                }>
                  {memoryStatus}
                </Badge>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    memoryStatus === 'critical' ? 'bg-destructive' :
                    memoryStatus === 'warning' ? 'bg-amber-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(100, memory.percentage)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Used: {formatBytes(memory.used)}</span>
                <span>Total: {formatBytes(memory.total)}</span>
                <span>Limit: {formatBytes(memory.limit)}</span>
              </div>
            </div>
          )}

          {/* Web Vitals */}
          <div className="pt-2 border-t border-border">
            <h4 className="font-medium mb-2 flex items-center gap-1">
              <TrendingUp className="size-3" />
              Web Vitals
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <VitalMetric label="LCP" value={vitals.lcp} unit="ms" good={2500} />
              <VitalMetric label="FID" value={vitals.fid} unit="ms" good={100} />
              <VitalMetric label="CLS" value={vitals.cls} unit="" good={0.1} isCLS />
              <VitalMetric label="FCP" value={vitals.fcp} unit="ms" good={1800} />
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

function VitalMetric({ label, value, unit, good, isCLS }: {
  label: string
  value: number | undefined
  unit: string
  good: number
  isCLS?: boolean
}) {
  if (value === undefined) {
    return (
      <div className="text-muted-foreground">
        <span className="font-medium">{label}</span>
        <span className="text-xs">—</span>
      </div>
    )
  }

  const isGood = isCLS ? value <= good : value <= good

  return (
    <div className="text-muted-foreground">
      <span className="font-medium">{label}</span>
      <span className={`ml-1 font-mono ${isGood ? 'text-green-500' : 'text-red-500'}`}>
        {isCLS ? value.toFixed(3) : Math.round(value)}{unit}
      </span>
    </div>
  )
}

