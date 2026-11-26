import { useState, useEffect, useCallback } from 'react'
import { browserInference, ModelInfo, InferenceOptions, InferenceResult } from '../inference/BrowserInferenceEngine'
import { getModelRegistry, BrowserModelInfo, DeviceCapabilities } from '../inference/ModelRegistry'
import { InferenceOptions, InferenceResult } from '../inference/BrowserInferenceEngine'

export function useInference() {
  const [isInitialized, setIsInitialized] = useState(false)
  const [engineInfo, setEngineInfo] = useState<any>(null)
  const [availableModels, setAvailableModels] = useState<BrowserModelInfo[]>([])
  const [loadedModels, setLoadedModels] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Initialize inference engine
  const initialize = useCallback(async (backend?: InferenceOptions['backend']) => {
    try {
      setError(null)
      await browserInference.initialize({ backend })
      setEngineInfo(browserInference.getEngineInfo())
      setIsInitialized(true)

      // Load model registry
      const registry = getModelRegistry()
      setAvailableModels(registry.getAllModels())
      setLoadedModels(browserInference.getLoadedModels().map(m => m.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize inference engine')
    }
  }, [])

  // Load a model
  const loadModel = useCallback(async (model: BrowserModelInfo, options: InferenceOptions = {}) => {
    setIsLoading(true)
    setError(null)

    try {
      // Convert to ModelInfo format
      const modelInfo: ModelInfo = {
        id: model.id,
        name: model.name,
        format: model.format,
        taskType: model.taskType,
        architecture: model.architecture,
        size: model.sizeMB,
        quantization: model.quantization,
        minVramMb: model.minMemoryMB,
        minRamMb: model.minMemoryMB,
        requiredGpu: model.supportsWebGPU && !model.supportsWASM,
        supportedRuntimes: ['webgpu', 'wasm'],
        tasks: [model.taskType],
      }

      await browserInference.loadModel(modelInfo, {
        ...options,
        progressCallback: (progress, stage) => {
          options.progressCallback?.(progress, stage)
        }
      })

      setLoadedModels(browserInference.getLoadedModels().map(m => m.id))
      return { success: true }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load model'
      setError(message)
      return { success: false, error: message }
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Run inference
  const runInference = useCallback(async (
    modelId: string,
    inputs: any,
    options: InferenceOptions = {}
  ): Promise<InferenceResult> => {
    setError(null)

    try {
      const result = await browserInference.runInference(modelId, inputs, options)
      return result
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Inference failed'
      setError(message)
      return { success: false, error: message }
    }
  }, [])

  // Unload model
  const unloadModel = useCallback((modelId: string) => {
    const success = browserInference.unloadModel(modelId)
    if (success) {
      setLoadedModels(browserInference.getLoadedModels().map(m => m.id))
    }
    return success
  }, [])

  // Auto-initialize on mount
  useEffect(() => {
    initialize()
  }, [initialize])

  return {
    // State
    isInitialized,
    engineInfo,
    availableModels,
    loadedModels,
    isLoading,
    error,

    // Actions
    initialize,
    loadModel,
    runInference,
    unloadModel,

    // Helpers
    getModelsByTask: (task: BrowserModelInfo['taskType']) =>
      availableModels.filter(m => m.taskType === task),
    isModelLoaded: (modelId: string) => loadedModels.includes(modelId),
  }
}

/**
 * Hook for managing inference sessions with progress tracking
 */
export function useInferenceSession(modelId: string) {
  const [progress, setProgress] = useState(0)
  const [stage, setStage] = useState('')
  const [isRunning, setIsRunning] = useState(false)
  const [result, setResult] = useState<InferenceResult | null>(null)
  const { runInference, isModelLoaded } = useInference()

  const run = useCallback(async (inputs: any, options: InferenceOptions = {}) => {
    if (!isModelLoaded(modelId)) {
      return { success: false, error: 'Model not loaded' }
    }

    setIsRunning(true)
    setProgress(0)
    setStage('Starting...')
    setResult(null)

    try {
      const result = await runInference(modelId, inputs, {
        ...options,
        progressCallback: (p, s) => {
          setProgress(p)
          setStage(s)
        }
      })

      setResult(result)
      setProgress(100)
      setStage(result.success ? 'Complete' : 'Failed')
      return result
    } catch (err) {
      const errorResult: InferenceResult = {
        success: false,
        error: err instanceof Error ? err.message : 'Unknown error',
      }
      setResult(errorResult)
      setStage('Error')
      return errorResult
    } finally {
      setIsRunning(false)
    }
  }, [modelId, runInference, isModelLoaded])

  return {
    progress,
    stage,
    isRunning,
    result,
    run,
    reset: () => {
      setProgress(0)
      setStage('')
      setResult(null)
    }
  }
}

