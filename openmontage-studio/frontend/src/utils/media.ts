/**
 * Media Handling Utilities for IMDE AI Studio.
 *
 * Handles large media files, video processing, image optimization, and streaming.
 */

/**
 * Supported media types
 */
export const MEDIA_TYPES = {
  video: ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska'],
  image: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml'],
  audio: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp3', 'audio/flac', 'audio/aac'],
} as const

export type MediaType = 'video' | 'image' | 'audio'
export type MimeType = typeof MEDIA_TYPES.video[number] | typeof MEDIA_TYPES.image[number] | typeof MEDIA_TYPES.audio[number]

/**
 * File size limits
 */
export const MAX_FILE_SIZES = {
  video: 500 * 1024 * 1024,   // 500 MB
  image: 50 * 1024 * 1024,    // 50 MB
  audio: 100 * 1024 * 1024,   // 100 MB
} as const

/**
 * Video processing options
 */
export interface VideoProcessingOptions {
  width?: number
  height?: number
  fps?: number
  bitrate?: number
  codec?: 'h264' | 'vp9' | 'av1'
  preset?: 'ultrafast' | 'fast' | 'medium' | 'slow' | 'veryslow'
  crf?: number
}

/**
 * Image processing options
 */
export interface ImageProcessingOptions {
  width?: number
  height?: number
  quality?: number
  format?: 'jpeg' | 'png' | 'webp' | 'avif'
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside'
  background?: string
}

/**
 * Media metadata
 */
export interface MediaMetadata {
  type: MediaType
  mimeType: string
  size: number
  width?: number
  height?: number
  duration?: number
  fps?: number
  bitrate?: number
  codec?: string
  format?: string
  hasAudio?: boolean
  hasVideo?: boolean
}

/**
 * Validate media file
 */
export function validateMediaFile(
  file: File,
  expectedType: MediaType
): { valid: boolean; error?: string } {
  const allowedTypes = MEDIA_TYPES[expectedType]

  if (!allowedTypes.includes(file.type as any)) {
    return {
      valid: false,
      error: `Invalid file type. Expected ${expectedType}, got ${file.type}`,
    }
  }

  const maxSize = MAX_FILE_SIZES[expectedType]
  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File too large. Maximum size for ${expectedType} is ${formatFileSize(maxSize)}`,
    }
  }

  return { valid: true }
}

/**
 * Get media type from MIME type
 */
export function getMediaType(mimeType: string): MediaType | null {
  for (const [type, types] of Object.entries(MEDIA_TYPES)) {
    if (types.includes(mimeType as any)) {
      return type as MediaType
    }
  }
  return null
}

/**
 * Format file size
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * Create object URL for media preview
 */
export function createMediaPreview(file: File): string {
  return URL.createObjectURL(file)
}

/**
 * Revoke object URL
 */
export function revokeMediaPreview(url: string): void {
  URL.revokeObjectURL(url)
}

/**
 * Extract video metadata
 */
export async function extractVideoMetadata(file: File): Promise<MediaMetadata> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video')
    video.preload = 'metadata'
    video.src = URL.createObjectURL(file)

    video.onloadedmetadata = () => {
      const metadata: MediaMetadata = {
        type: 'video',
        mimeType: file.type,
        size: file.size,
        width: video.videoWidth,
        height: video.videoHeight,
        duration: video.duration,
      }

      URL.revokeObjectURL(video.src)
      resolve(metadata)
    }

    video.onerror = () => {
      URL.revokeObjectURL(video.src)
      reject(new Error('Failed to load video metadata'))
    }
  })
}

/**
 * Extract image metadata
 */
export async function extractImageMetadata(file: File): Promise<MediaMetadata> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.src = URL.createObjectURL(file)

    img.onload = () => {
      const metadata: MediaMetadata = {
        type: 'image',
        mimeType: file.type,
        size: file.size,
        width: img.naturalWidth,
        height: img.naturalHeight,
      }

      URL.revokeObjectURL(img.src)
      resolve(metadata)
    }

    img.onerror = () => {
      URL.revokeObjectURL(img.src)
      reject(new Error('Failed to load image metadata'))
    }
  })
}

/**
 * Extract audio metadata
 */
export async function extractAudioMetadata(file: File): Promise<MediaMetadata> {
  return new Promise((resolve, reject) => {
    const audio = document.createElement('audio')
    audio.preload = 'metadata'
    audio.src = URL.createObjectURL(file)

    audio.onloadedmetadata = () => {
      const metadata: MediaMetadata = {
        type: 'audio',
        mimeType: file.type,
        size: file.size,
        duration: audio.duration,
      }

      URL.revokeObjectURL(audio.src)
      resolve(metadata)
    }

    audio.onerror = () => {
      URL.revokeObjectURL(audio.src)
      reject(new Error('Failed to load audio metadata'))
    }
  })
}

/**
 * Generate video thumbnail
 */
export async function generateVideoThumbnail(
  file: File,
  time: number = 1,
  maxWidth: number = 320
): Promise<string> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video')
    video.preload = 'metadata'
    video.src = URL.createObjectURL(file)
    video.muted = true

    video.onloadedmetadata = () => {
      video.currentTime = Math.min(time, video.duration / 2)
    }

    video.onseeked = () => {
      const canvas = document.createElement('canvas')
      const scale = maxWidth / video.videoWidth
      canvas.width = maxWidth
      canvas.height = video.videoHeight * scale

      const ctx = canvas.getContext('2d')!
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

      const thumbnail = canvas.toDataURL('image/jpeg', 0.8)
      URL.revokeObjectURL(video.src)
      resolve(thumbnail)
    }

    video.onerror = () => {
      URL.revokeObjectURL(video.src)
      reject(new Error('Failed to generate thumbnail'))
    }
  })
}

/**
 * Resize image in browser
 */
export async function resizeImage(
  file: File,
  options: ImageProcessingOptions = {}
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.src = URL.createObjectURL(file)

    img.onload = () => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')!

      // Calculate dimensions
      let { width, height } = calculateDimensions(
        img.naturalWidth,
        img.naturalHeight,
        options
      )

      canvas.width = width
      canvas.height = height

      // Draw with background if needed
      if (options.background && options.fit !== 'cover') {
        ctx.fillStyle = options.background
        ctx.fillRect(0, 0, width, height)
      }

      ctx.drawImage(img, 0, 0, width, height)

      const format = options.format || 'jpeg'
      const quality = options.quality || 0.9

      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(img.src)
          if (blob) resolve(blob)
          else reject(new Error('Failed to create blob'))
        },
        `image/${format}`,
        quality
      )
    }

    img.onerror = () => {
      URL.revokeObjectURL(img.src)
      reject(new Error('Failed to load image'))
    }
  })
}

/**
 * Calculate dimensions for image resize
 */
function calculateDimensions(
  naturalWidth: number,
  naturalHeight: number,
  options: ImageProcessingOptions
): { width: number; height: number } {
  const targetWidth = options.width
  const targetHeight = options.height
  const fit = options.fit || 'cover'

  if (targetWidth && targetHeight) {
    if (fit === 'cover') {
      const scale = Math.max(targetWidth / naturalWidth, targetHeight / naturalHeight)
      return {
        width: Math.round(naturalWidth * scale),
        height: Math.round(naturalHeight * scale),
      }
    } else if (fit === 'contain') {
      const scale = Math.min(targetWidth / naturalWidth, targetHeight / naturalHeight)
      return {
        width: Math.round(naturalWidth * scale),
        height: Math.round(naturalHeight * scale),
      }
    } else {
      return { width: targetWidth, height: targetHeight }
    }
  }

  if (targetWidth) {
    const scale = targetWidth / naturalWidth
    return { width: targetWidth, height: Math.round(naturalHeight * scale) }
  }

  if (targetHeight) {
    const scale = targetHeight / naturalHeight
    return { width: Math.round(naturalWidth * scale), height: targetHeight }
  }

  return { width: naturalWidth, height: naturalHeight }
}

/**
 * Convert image format
 */
export async function convertImageFormat(
  file: File,
  format: 'jpeg' | 'png' | 'webp' | 'avif',
  quality: number = 0.9
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.src = URL.createObjectURL(file)

    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight

      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)

      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(img.src)
          if (blob) resolve(blob)
          else reject(new Error('Failed to convert image'))
        },
        `image/${format}`,
        quality
      )
    }

    img.onerror = () => {
      URL.revokeObjectURL(img.src)
      reject(new Error('Failed to load image for conversion'))
    }
  })
}

/**
 * Create media stream from file
 */
export async function createMediaStream(file: File): Promise<MediaStream> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video')
    video.src = URL.createObjectURL(file)
    video.muted = true
    video.playsInline = true

    video.onloadedmetadata = () => {
      const stream = video.captureStream()
      URL.revokeObjectURL(video.src)
      resolve(stream)
    }

    video.onerror = () => {
      URL.revokeObjectURL(video.src)
      reject(new Error('Failed to create media stream'))
    }
  })
}

/**
 * Download media file
 */
export function downloadMedia(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Read file as base64
 */
export function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

/**
 * Read file as array buffer
 */
export function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as ArrayBuffer)
    reader.onerror = () => reject(reader.error)
    reader.readAsArrayBuffer(file)
  })
}

/**
 * Create video from images (client-side)
 */
export interface FrameCaptureOptions {
  fps: number
  width: number
  height: number
  mimeType?: string
  quality?: number
}

export class FrameCapture {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private mediaRecorder: MediaRecorder | null = null
  private chunks: Blob[] = []
  private options: FrameCaptureOptions

  constructor(options: FrameCaptureOptions) {
    this.options = {
      mimeType: 'video/webm;codecs=vp9',
      quality: 0.8,
      ...options,
    }

    this.canvas = document.createElement('canvas')
    this.canvas.width = options.width
    this.canvas.height = options.height
    this.ctx = this.canvas.getContext('2d')!
  }

  async start(): Promise<void> {
    const stream = this.canvas.captureStream(this.options.fps)
    this.mediaRecorder = new MediaRecorder(stream, {
      mimeType: this.options.mimeType,
    })

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        this.chunks.push(event.data)
      }
    }

    this.mediaRecorder.start(1000 / this.options.fps)
  }

  addFrame(drawFn: (ctx: CanvasRenderingContext2D) => void): void {
    drawFn(this.ctx)
  }

  async stop(): Promise<Blob> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder) {
        resolve(new Blob())
        return
      }

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: this.options.mimeType })
        resolve(blob)
      }

      this.mediaRecorder.stop()
    }
  }

  }

/**
 * Video compression using WebCodecs (modern browsers)
 */
export async function compressVideoWebCodecs(
  file: File,
  options: VideoProcessingOptions
): Promise<Blob> {
  // This would use the WebCodecs API for hardware-accelerated encoding
  // For now, return the original file as fallback
  console.warn('WebCodecs video compression not yet implemented')
  return file
}

/**
 * Check if media codec is supported
 */
export function isCodecSupported(mimeType: string): boolean {
  if (typeof MediaRecorder === 'undefined') return false
  return MediaRecorder.isTypeSupported(mimeType)
}

/**
 * Get supported video codecs
 */
export function getSupportedVideoCodecs(): string[] {
  const codecs = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm;codecs=h264',
    'video/mp4;codecs=h264',
    'video/mp4;codecs=avc1.42E01E',
  ]

  return codecs.filter(isCodecSupported)
}

/**
 * Estimate video file size
 */
export function estimateVideoSize(
  durationSeconds: number,
  width: number,
  height: number,
  fps: number,
  bitrateMbps: number
): number {
  // Rough estimation: bitrate * duration / 8 (bits to bytes)
  const bits = bitrateMbps * 1_000_000 * durationSeconds
  return bits / 8
}

/**
 * Streaming video player helper
 */
export interface StreamingVideoOptions {
  src: string
  type: 'hls' | 'dash' | 'progressive'
  onProgress?: (buffered: number, total: number) => void
  onError?: (error: Error) => void
}

export function createStreamingVideo(options: StreamingVideoOptions): HTMLVideoElement {
  const video = document.createElement('video')
  video.src = options.src
  video.crossOrigin = 'anonymous'
  video.preload = 'metadata'

  if (options.type === 'hls' && typeof Hls !== 'undefined') {
    const hls = new Hls()
    hls.loadSource(options.src)
    hls.attachMedia(video)
  }

  video.addEventListener('progress', () => {
    if (options.onProgress && video.buffered.length > 0) {
      const buffered = video.buffered.end(video.buffered.length - 1)
      options.onProgress(buffered, video.duration)
    }
  })

  video.addEventListener('error', () => {
    if (options.onError) {
      options.onError(new Error(video.error?.message || 'Video playback error'))
    }
  })

  return video
}