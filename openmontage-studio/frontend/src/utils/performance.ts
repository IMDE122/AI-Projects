/**
 * Performance Optimization Utilities for IMDE AI Studio.
 */

import { useCallback, useRef, useEffect, useState } from 'react'

/**
 * Debounce function for rate limiting
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate = false
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null
      if (!immediate) func(...args)
    }

    const callNow = immediate && !timeout

    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(later, wait)

    if (callNow) func(...args)
  }
}

/**
 * Throttle function for rate limiting
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

/**
 * Request idle callback polyfill
 */
export function requestIdleCallback(
  callback: IdleRequestCallback,
  options?: IdleRequestOptions
): number {
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    return window.requestIdleCallback(callback, options)
  }

  return window.setTimeout(() => {
    const start = performance.now()
    callback({
      didTimeout: false,
      timeRemaining: () => Math.max(0, 50 - (performance.now() - start)),
    } as IdleDeadline)
  }, 1) as unknown as number
}

export function cancelIdleCallback(id: number): void {
  if (typeof window !== 'undefined' && 'cancelIdleCallback' in window) {
    window.cancelIdleCallback(id)
  } else {
    window.clearTimeout(id)
  }
}

/**
 * Virtual scrolling helper for large lists
 */
export interface VirtualScrollOptions {
  itemHeight: number
  containerHeight: number
  overscan?: number
}

export function calculateVirtualRange(
  scrollTop: number,
  totalItems: number,
  options: VirtualScrollOptions
): { startIndex: number; endIndex: number; offsetY: number } {
  const { itemHeight, containerHeight, overscan = 5 } = options

  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan)
  const visibleCount = Math.ceil(containerHeight / itemHeight)
  const endIndex = Math.min(totalItems, startIndex + visibleCount + overscan * 2)
  const offsetY = startIndex * itemHeight

  return { startIndex, endIndex, offsetY }
}

/**
 * Image lazy loading utility
 */
export function createLazyImageObserver(
  callback: (entry: IntersectionObserverEntry) => void,
  options: IntersectionObserverInit = {}
): IntersectionObserver | null {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    return null
  }

  return new IntersectionObserver((entries) => {
    entries.forEach(callback)
  }, {
    rootMargin: '50px',
    threshold: 0.01,
    ...options,
  })
}

/**
 * Memory monitoring
 */
export interface MemoryInfo {
  usedJSHeapSize: number
  totalJSHeapSize: number
  jsHeapSizeLimit: number
  usedPercentage: number
}

export function getMemoryInfo(): MemoryInfo | null {
  if (typeof performance !== 'undefined' && 'memory' in performance) {
    const memory = (performance as any).memory
    return {
      usedJSHeapSize: memory.usedJSHeapSize,
      totalJSHeapSize: memory.totalJSHeapSize,
      jsHeapSizeLimit: memory.jsHeapSizeLimit,
      usedPercentage: (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100,
    }
  }
  return null
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * Performance marking and measuring
 */
export function markPerformance(name: string): void {
  if ('performance' in window && 'mark' in performance) {
    performance.mark(name)
  }
}

export function measurePerformance(name: string, startMark: string, endMark?: string): number | null {
  if ('performance' in window && 'measure' in performance) {
    try {
      const measureName = `${name}_measure`
      performance.measure(measureName, startMark, endMark)
      const entries = performance.getEntriesByName(measureName)
      if (entries.length > 0) {
        return entries[entries.length - 1].duration
      }
    } catch {}
  }
  return null
}

export function getPerformanceEntries(name: string): PerformanceEntry[] {
  if ('performance' in window) {
    return performance.getEntriesByName(name)
  }
  return []
}

/**
 * Bundle size analysis helper
 */
export interface ChunkInfo {
  name: string
  size: number
  gzippedSize?: number
}

export async function analyzeBundleSizes(): Promise<ChunkInfo[]> {
  // This would typically be run at build time
  // Here we provide a runtime approximation
  const chunks: ChunkInfo[] = []

  if ('performance' in window) {
    const entries = performance.getEntriesByType('resource')
    for (const entry of entries) {
      if (entry.name.includes('.js') || entry.name.includes('.css')) {
        chunks.push({
          name: entry.name.split('/').pop() || entry.name,
          size: (entry as any).transferSize || (entry as any).encodedBodySize || 0,
        })
      }
    }
  }

  return chunks.sort((a, b) => b.size - a.size)
}

/**
 * Web Vitals measurement
 */
export interface WebVitals {
  cls?: number
  fid?: number
  lcp?: number
  fcp?: number
  ttfb?: number
}

export function measureWebVitals(): Promise<WebVitals> {
  return new Promise((resolve) => {
    const vitals: WebVitals = {}
    let resolved = false

    const tryResolve = () => {
      if (!resolved && (vitals.lcp || vitals.fid || vitals.cls)) {
        resolved = true
        resolve(vitals)
      }
    }

    // CLS
    if ('PerformanceObserver' in window) {
      try {
        const clsObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if ((entry as any).hadRecentInput === false) {
              vitals.cls = ((vitals.cls || 0) + (entry as any).value)
            }
          }
          tryResolve()
        })
        clsObserver.observe({ type: 'layout-shift', buffered: true })
      } catch {}

      // FID
      try {
        const fidObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            vitals.fid = (entry as any).processingStart - entry.startTime
          }
          tryResolve()
        })
        fidObserver.observe({ type: 'first-input', buffered: true })
      } catch {}

      // LCP
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries()
          const lastEntry = entries[entries.length - 1]
          vitals.lcp = lastEntry.startTime
          tryResolve()
        })
        lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true })
      } catch {}

      // FCP
      try {
        const fcpObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.name === 'first-contentful-paint') {
              vitals.fcp = entry.startTime
            }
          }
          tryResolve()
        })
        fcpObserver.observe({ type: 'paint', buffered: true })
      } catch {}
    }

    // Fallback timeout
    setTimeout(() => resolve(vitals), 5000)
  })
}

/**
 * React hook for performance monitoring
 */
export function usePerformanceMonitor() {
  const [memory, setMemory] = useState<MemoryInfo | null>(null)
  const [vitals, setVitals] = useState<WebVitals>({})
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    // Monitor memory
    const checkMemory = () => {
      const info = getMemoryInfo()
      if (info) setMemory(info)
    }

    checkMemory()
    intervalRef.current = setInterval(checkMemory, 5000)

    // Measure web vitals
    measureWebVitals().then(setVitals)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  return { memory, vitals }
}

import { useState, useEffect, useRef } from 'react'

/**
 * Lazy loading hook for components
 */
export function useLazyLoad<T>(
  importFn: () => Promise<{ default: T }>,
  deps: any[] = []
): { Component: T | null; loading: boolean; error: Error | null } {
  const [Component, setComponent] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    setError(null)

    importFn()
      .then((module) => {
        if (mounted) {
          setComponent(module.default)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err)
          setLoading(false)
        }
      })

    return () => {
      mounted = false
    }
  }, deps)

  return { Component, loading, error }
}

import { useState } from 'react'

/**
 * Intersection observer hook for lazy loading
 */
export function useIntersectionObserver(
  options: IntersectionObserverInit = {}
): [React.RefObject<HTMLDivElement>, boolean] {
  const ref = useRef<HTMLDivElement>(null)
  const [isIntersecting, setIsIntersecting] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => setIsIntersecting(entry.isIntersecting),
      { rootMargin: '100px', threshold: 0.1, ...options }
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [options])

  return [ref, isIntersecting]
}

import { useRef } from 'react'