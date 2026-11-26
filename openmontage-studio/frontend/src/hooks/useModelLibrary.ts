import { create } from 'zustand'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

export interface Model {
  id: string
  name: string
  source: 'local' | 'cloud' | 'builtin'
  provider?: string
  format: string
  architecture: string
  quantization?: string
  parameterCount?: string
  tasks: string[]
  minVramMb: number
  minRamMb: number
  status: 'available' | 'downloading' | 'missing' | 'corrupted' | 'incompatible' | 'validating'
  localPath?: string
  downloadUrl?: string
  sizeBytes: number
  cloudModelId?: string
  costPerUnit?: number
  costUnit?: string
  description?: string
  tags: string[]
}

interface ModelLibraryState {
  models: Model[]
  stats: Record<string, number>
  setModels: (models: Model[]) => void
  setStats: (stats: Record<string, number>) => void
  addModel: (model: Model) => void
  removeModel: (id: string) => void
  updateModel: (id: string, data: Partial<Model>) => void
}

export const useModelLibrary = create<ModelLibraryState>((set) => ({
  models: [],
  stats: {},
  setModels: (models) => set({ models }),
  setStats: (stats) => set({ stats }),
  addModel: (model) => set((state) => ({ models: [...state.models, model] })),
  removeModel: (id) => set((state) => ({ models: state.models.filter(m => m.id !== id) })),
  updateModel: (id, data) => set((state) => ({
    models: state.models.map(m => m.id === id ? { ...m, ...data } : m)
  })),
}))

// API functions
async function fetchModels(): Promise<Model[]> {
  const response = await fetch('/api/models')
  if (!response.ok) throw new Error('Failed to fetch models')
  return response.json()
}

async function fetchModelStats(): Promise<Record<string, number>> {
  const response = await fetch('/api/models/stats')
  if (!response.ok) throw new Error('Failed to fetch stats')
  return response.json()
}

async function scanLocalModels(): Promise<Model[]> {
  const response = await fetch('/api/models/scan', { method: 'POST' })
  if (!response.ok) throw new Error('Failed to scan models')
  return response.json()
}

async function validateModel(modelId: string): Promise<{ success: boolean; message: string }> {
  const response = await fetch(`/api/models/${modelId}/validate`, { method: 'POST' })
  if (!response.ok) throw new Error('Failed to validate model')
  return response.json()
}

async function deleteModel(modelId: string): Promise<void> {
  const response = await fetch(`/api/models/${modelId}`, { method: 'DELETE' })
  if (!response.ok) throw new Error('Failed to delete model')
}

// React Query hooks
export function useModels() {
  const queryClient = useQueryClient()
  const { models, setModels, addModel, removeModel, updateModel } = useModelLibrary()

  const query = useQuery({
    queryKey: ['models'],
    queryFn: fetchModels,
    onSuccess: (data) => setModels(data),
  })

  const scanMutation = useMutation({
    mutationFn: scanLocalModels,
    onSuccess: (data) => {
      data.forEach(model => addModel(model))
      toast.success(`Discovered ${data.length} models`)
    },
    onError: () => toast.error('Failed to scan for models'),
  })

  const validateMutation = useMutation({
    mutationFn: validateModel,
    onSuccess: (data, modelId) => {
      if (data.success) {
        updateModel(modelId, { status: 'available' })
        toast.success('Model validated successfully')
      } else {
        updateModel(modelId, { status: 'corrupted' })
        toast.error(data.message)
      }
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteModel,
    onSuccess: (_, modelId) => {
      removeModel(modelId)
      toast.success('Model removed')
    },
    onError: () => toast.error('Failed to remove model'),
  })

  return {
    models: query.data || models,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    scanModels: scanMutation.mutate,
    isScanning: scanMutation.isPending,
    validateModel: validateMutation.mutate,
    isValidating: validateMutation.isPending,
    deleteModel: deleteMutation.mutate,
    isDeleting: deleteMutation.isPending,
  }
}

export function useModelStats() {
  const { stats, setStats } = useModelLibrary()

  const query = useQuery({
    queryKey: ['modelStats'],
    queryFn: fetchModelStats,
    onSuccess: (data) => setStats(data),
  })

  return {
    stats: query.data || stats,
    isLoading: query.isLoading,
  }
}

// Toast helper (would use the actual toast from Toaster)
const toast = {
  success: (msg: string) => console.log('Success:', msg),
  error: (msg: string) => console.error('Error:', msg),
}