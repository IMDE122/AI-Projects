import { create } from 'zustand'
import { io, Socket } from 'socket.io-client'

interface BrowserCapabilities {
  webgpu: boolean
  webgpuAdapter: string
  wasm: boolean
  wasmSimd: boolean
  wasmThreads: boolean
  deviceMemoryGB: number
}

interface LocalService {
  name: string
  url: string
  available: boolean
  models: string[]
}

interface ConnectionState {
  status: 'connected' | 'connecting' | 'disconnected'
  androidConnected: boolean
  localhostServices: Record<string, LocalService>
  browserCapabilities: BrowserCapabilities
  socket: Socket | null
  connect: () => void
  disconnect: () => void
  checkAndroidConnection: () => Promise<void>
  checkLocalServices: () => Promise<void>
  detectBrowserCapabilities: () => void
}

const DEFAULT_CAPABILITIES: BrowserCapabilities = {
  webgpu: false,
  webgpuAdapter: '',
  wasm: true,
  wasmSimd: false,
  wasmThreads: false,
  deviceMemoryGB: 4,
}

export const useConnection = create<ConnectionState>((set, get) => ({
  status: 'disconnected',
  androidConnected: false,
  localhostServices: {},
  browserCapabilities: DEFAULT_CAPABILITIES,
  socket: null,

  connect: () => {
    const { socket } = get()
    if (socket?.connected) return

    const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:8000', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })

    newSocket.on('connect', () => {
      set({ status: 'connected' })
      // Subscribe to updates
      newSocket.emit('subscribe', 'system_status')
    })

    newSocket.on('disconnect', () => {
      set({ status: 'disconnected' })
    })

    newSocket.on('connect_error', () => {
      set({ status: 'disconnected' })
    })

    newSocket.on('system_status', (data: any) => {
      set({
        androidConnected: data.android_connected || false,
        localhostServices: data.localhost_services || {},
      })
    })

    set({ socket: newSocket })
  },

  disconnect: () => {
    const { socket } = get()
    if (socket) {
      socket.disconnect()
      set({ socket: null, status: 'disconnected' })
    }
  },

  checkAndroidConnection: async () => {
    try {
      const response = await fetch('/api/android/status')
      if (response.ok) {
        const data = await response.json()
        set({ androidConnected: data.connected })
      } else {
        set({ androidConnected: false })
      }
    } catch {
      set({ androidConnected: false })
    }
  },

  checkLocalServices: async () => {
    try {
      const response = await fetch('/api/localhost/services')
      if (response.ok) {
        const data = await response.json()
        set({ localhostServices: data })
      }
    } catch {
      // Ignore errors
    }
  },

  detectBrowserCapabilities: () => {
    const capabilities: BrowserCapabilities = {
      webgpu: false,
      webgpuAdapter: '',
      wasm: true,
      wasmSimd: false,
      wasmThreads: false,
      deviceMemoryGB: (navigator as any).deviceMemory || 4,
    }

    // Check WebGPU
    if ('gpu' in navigator) {
      capabilities.webgpu = true
      ;(navigator as any).gpu?.requestAdapter?.().then((adapter: any) => {
        if (adapter) {
          capabilities.webgpuAdapter = adapter.name || 'Unknown'
          set((state) => ({
            browserCapabilities: { ...state.browserCapabilities, webgpuAdapter: adapter.name || 'Unknown' }
          }))
        }
      }).catch(() => {})
    }

    // Check WASM features
    try {
      if (typeof WebAssembly !== 'undefined') {
        // Test SIMD
        const simdModule = new WebAssembly.Module(new Uint8Array([
          0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
          0x01, 0x05, 0x01, 0x60, 0x00, 0x01, 0x7b,
          0x03, 0x02, 0x01, 0x00, 0x0a, 0x09, 0x01,
          0x07, 0x00, 0x20, 0x00, 0x41, 0x00, 0x6a,
          0x0b
        ]))
        capabilities.wasmSimd = true
      }
    } catch {
      capabilities.wasmSimd = false
    }

    // Test threads
    try {
      const threadModule = new WebAssembly.Module(new Uint8Array([
        0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
        0x01, 0x05, 0x01, 0x60, 0x00, 0x01, 0x7b,
        0x03, 0x02, 0x01, 0x00, 0x0a, 0x09, 0x01,
        0x07, 0x00, 0x20, 0x00, 0x41, 0x00, 0x6a,
        0x0b
      ]))
      // Note: Full thread test requires SharedArrayBuffer
      capabilities.wasmThreads = typeof SharedArrayBuffer !== 'undefined'
    } catch {
      capabilities.wasmThreads = false
    }

    set({ browserCapabilities: capabilities })
  },
}))

// Initialize on load
if (typeof window !== 'undefined') {
  // Auto-detect capabilities
  setTimeout(() => {
    useConnection.getState().detectBrowserCapabilities()
    useConnection.getState().connect()
    useConnection.getState().checkAndroidConnection()
    useConnection.getState().checkLocalServices()
  }, 100)
}