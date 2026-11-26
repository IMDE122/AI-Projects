/**
 * Browser Inference Engine for IMDE AI Studio.
 *
 * Provides WebGPU and WebAssembly-based local inference capabilities.
 * Supports ONNX Runtime Web, Transformers.js, and custom WASM modules.
 */

import * as ort from 'onnxruntime-web'
import { AutoModel, AutoTokenizer, PreTrainedModel, PreTrainedTokenizer } from '@xenova/transformers'

export type InferenceBackend = 'webgpu' | 'wasm' | 'auto'
export type ModelFormat = 'onnx' | 'gguf' | 'transformers'
export type TaskType = 'text-generation' | 'text-to-image' | 'image-to-image' | 'text-to-video' | 'image-to-video'

export interface InferenceOptions {
  backend?: InferenceBackend
  modelPath?: string
  modelId?: string
  progressCallback?: (progress: number, stage: string) => void
  maxTokens?: number
  temperature?: number
  topP?: number
  seed?: number
}

export interface InferenceResult {
  success: boolean
  output?: any
  error?: string
  metadata?: {
    backend: InferenceBackend
    modelId: string
    durationMs: number
    tokensGenerated?: number
  }
}

export interface ModelInfo {
  id: string
  name: string
  format: ModelFormat
  taskType: TaskType
  architecture: string
  size: number
  quantization?: string
  minMemoryMB: number
  supportsWebGPU: boolean
  supportsWASM: boolean
  downloadUrl?: string
}

/**
 * Browser Inference Engine - Main class for local AI inference in browser
 */
export class BrowserInferenceEngine {
  private static instance: BrowserInferenceEngine | null = null
  private initialized = false
  private backend: InferenceBackend = 'auto'
  private availableBackends: InferenceBackend[] = []
  private loadedModels: Map<string, LoadedModel> = new Map()
  private modelCache: Map<string, ModelInfo> = new Map()

  private constructor() {}

  static getInstance(): BrowserInferenceEngine {
    if (!BrowserInferenceEngine.instance) {
      BrowserInferenceEngine.instance = new BrowserInferenceEngine()
    }
    return BrowserInferenceEngine.instance
  }

  /**
   * Initialize the inference engine and detect available backends
   */
  async initialize(options: { backend?: InferenceBackend } = {}): Promise<void> {
    if (this.initialized) return

    this.backend = options.backend || 'auto'
    await this.detectBackends()
    this.initialized = true

    console.log('[BrowserInferenceEngine] Initialized with backends:', this.availableBackends)
  }

  /**
   * Detect available inference backends
   */
  private async detectBackends(): Promise<void> {
    const backends: InferenceBackend[] = []

    // Check WebGPU
    if (await this.checkWebGPUSupport()) {
      backends.push('webgpu')
    }

    // Check WebAssembly
    if (await this.checkWASMSupport()) {
      backends.push('wasm')
    }

    this.availableBackends = backends.length > 0 ? backends : ['wasm']
  }

  /**
   * Check WebGPU support
   */
  private async checkWebGPUSupport(): Promise<boolean> {
    if (typeof navigator === 'undefined' || !('gpu' in navigator)) {
      return false
    }

    try {
      const adapter = await (navigator as any).gpu?.requestAdapter?.()
      return !!adapter
    } catch {
      return false
    }
  }

  /**
   * Check WebAssembly support
   */
  private async checkWASMSupport(): Promise<boolean> {
    try {
      // Test basic WASM
      const module = new WebAssembly.Module(new Uint8Array([
        0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00
      ]))
      return true
    } catch {
      return false
    }
  }

  /**
   * Get the best available backend for a model
   */
  getBestBackend(modelInfo: ModelInfo): InferenceBackend {
    if (this.backend !== 'auto') {
      if (this.availableBackends.includes(this.backend)) {
        return this.backend
      }
    }

    // Prefer WebGPU for supported models
    if (modelInfo.supportsWebGPU && this.availableBackends.includes('webgpu')) {
      return 'webgpu'
    }

    // Fall back to WASM
    if (modelInfo.supportsWASM && this.availableBackends.includes('wasm')) {
      return 'wasm'
    }

    return this.availableBackends[0] || 'wasm'
  }

  /**
   * Load a model for inference
   */
  async loadModel(modelInfo: ModelInfo, options: InferenceOptions = {}): Promise<LoadedModel> {
    const modelKey = `${modelInfo.id}-${options.backend || 'auto'}`

    // Check if already loaded
    const cached = this.loadedModels.get(modelKey)
    if (cached) {
      return cached
    }

    const backend = options.backend || this.getBestBackend(modelInfo)
    const startTime = performance.now()

    try {
      let model: LoadedModel

      switch (modelInfo.format) {
        case 'onnx':
          model = await this.loadONNXModel(modelInfo, backend, options)
          break
        case 'transformers':
          model = await this.loadTransformersModel(modelInfo, backend, options)
          break
        case 'gguf':
          model = await this.loadGGUFModel(modelInfo, backend, options)
          break
        default:
          throw new Error(`Unsupported model format: ${modelInfo.format}`)
      }

      model.loadTime = performance.now() - startTime
      this.loadedModels.set(modelKey, model)

      console.log(`[BrowserInferenceEngine] Loaded ${modelInfo.name} in ${model.loadTime.toFixed(0)}ms using ${backend}`)
      return model

    } catch (error) {
      console.error(`[BrowserInferenceEngine] Failed to load ${modelInfo.name}:`, error)
      throw error
    }
  }

  /**
   * Load ONNX model using ONNX Runtime Web
   */
  private async loadONNXModel(
    modelInfo: ModelInfo,
    backend: InferenceBackend,
    options: InferenceOptions
  ): Promise<LoadedModel> {
    const sessionOptions: ort.InferenceSession.SessionOptions = {
      executionProviders: backend === 'webgpu' ? ['webgpu'] : ['wasm'],
      graphOptimizationLevel: 'all',
      enableMemPattern: true,
      enableCpuMemArena: true,
    }

    // For remote models, we need to fetch the model file
    const modelUrl = options.modelPath || modelInfo.downloadUrl
    if (!modelUrl) {
      throw new Error('No model URL provided for ONNX model')
    }

    const session = await ort.InferenceSession.create(modelUrl, sessionOptions)

    return {
      id: modelInfo.id,
      type: 'onnx',
      session,
      backend,
      inputNames: session.inputNames,
      outputNames: session.outputNames,
    }
  }

  /**
   * Load model using Transformers.js
   */
  private async loadTransformersModel(
    modelInfo: ModelInfo,
    backend: InferenceBackend,
    options: InferenceOptions
  ): Promise<LoadedModel> {
    const device = backend === 'webgpu' ? 'webgpu' : 'wasm'

    // Load tokenizer and model
    const [tokenizer, model] = await Promise.all([
      AutoTokenizer.from_pretrained(modelInfo.modelId || options.modelId || modelInfo.name, {
        progress_callback: (progress) => options.progressCallback?.(progress * 50, 'Loading tokenizer'),
      }),
      AutoModel.from_pretrained(modelInfo.modelId || options.modelId || modelInfo.name, {
        device,
        dtype: 'fp16',
        progress_callback: (progress) => options.progressCallback?.(50 + progress * 50, 'Loading model'),
      })
    ])

    return {
      id: modelInfo.id,
      type: 'transformers',
      model,
      tokenizer,
      backend,
      device,
    }
  }

  /**
   * Load GGUF model (requires custom WASM implementation)
   */
  private async loadGGUFModel(
    modelInfo: ModelInfo,
    backend: InferenceBackend,
    options: InferenceOptions
  ): Promise<LoadedModel> {
    // GGUF in browser requires llama.cpp WASM port or similar
    // This is a placeholder - would need actual WASM module
    throw new Error('GGUF models not yet supported in browser. Use ONNX or Transformers.js formats.')
  }

  /**
   * Run inference on loaded model
   */
  async runInference(
    modelId: string,
    inputs: any,
    options: InferenceOptions = {}
  ): Promise<InferenceResult> {
    const modelKey = `${modelId}-${options.backend || 'auto'}`
    const loadedModel = this.loadedModels.get(modelKey)

    if (!loadedModel) {
      return {
        success: false,
        error: `Model not loaded: ${modelId}. Call loadModel first.`,
      }
    }

    const startTime = performance.now()

    try {
      let output: any

      switch (loadedModel.type) {
        case 'onnx':
          output = await this.runONNXInference(loadedModel, inputs)
          break
        case 'transformers':
          output = await this.runTransformersInference(loadedModel, inputs, options)
          break
        default:
          throw new Error(`Unknown model type: ${loadedModel.type}`)
      }

      const duration = performance.now() - startTime

      return {
        success: true,
        output,
        metadata: {
          backend: loadedModel.backend,
          modelId,
          durationMs: duration,
        },
      }

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Inference failed',
        metadata: {
          backend: loadedModel.backend,
          modelId,
          durationMs: performance.now() - startTime,
        },
      }
    }
  }

  /**
   * Run ONNX inference
   */
  private async runONNXInference(loadedModel: LoadedONNXModel, inputs: any): Promise<any> {
    // Prepare inputs for ONNX Runtime
    const feeds: Record<string, ort.Tensor> = {}

    for (const [name, value] of Object.entries(inputs)) {
      feeds[name] = this.createTensor(value)
    }

    const results = await loadedModel.session.run(feeds)

    // Convert outputs to JavaScript objects
    const output: Record<string, any> = {}
    for (const [name, tensor] of Object.entries(results)) {
      output[name] = tensor.data
    }

    return output
  }

  /**
   * Run Transformers.js inference
   */
  private async runTransformersInference(
    loadedModel: LoadedTransformersModel,
    inputs: any,
    options: InferenceOptions
  ): Promise<any> {
    const { model, tokenizer } = loadedModel

    // Text generation
    if (inputs.text || inputs.input_ids) {
      const inputText = inputs.text || tokenizer.decode(inputs.input_ids)

      const tokens = await tokenizer(inputText, { return_tensors: 'pt' })

      const output = await model.generate(tokens.input_ids, {
        max_new_tokens: options.maxTokens || 256,
        temperature: options.temperature || 0.7,
        top_p: options.topP || 0.9,
        do_sample: true,
        pad_token_id: tokenizer.pad_token_id,
      })

      const generatedText = tokenizer.decode(output[0], { skip_special_tokens: true })
      return { text: generatedText, tokens: output[0].length }
    }

    // For other tasks, return raw model output
    const output = await model(inputs)
    return output
  }

  /**
   * Create ONNX tensor from JavaScript value
   */
  private createTensor(value: any): ort.Tensor {
    if (typeof value === 'number') {
      return new ort.Tensor('float32', new Float32Array([value]), [1])
    }

    if (Array.isArray(value)) {
      // Flatten array and determine shape
      const flat = value.flat(Infinity)
      const shape = this.inferShape(value)
      return new ort.Tensor('float32', new Float32Array(flat), shape)
    }

    if (value instanceof Float32Array) {
      return new ort.Tensor('float32', value, [value.length])
    }

    throw new Error(`Cannot create tensor from value: ${typeof value}`)
  }

  /**
   * Infer shape from nested array
   */
  private inferShape(arr: any[]): number[] {
    const shape: number[] = []
    let current: any = arr

    while (Array.isArray(current)) {
      shape.push(current.length)
      current = current[0]
    }

    return shape
  }

  /**
   * Unload a model to free memory
   */
  unloadModel(modelId: string, backend?: InferenceBackend): boolean {
    const key = `${modelId}-${backend || 'auto'}`
    const model = this.loadedModels.get(key)

    if (!model) return false

    // Release resources
    if (model.type === 'onnx' && model.session) {
      model.session.release()
    }

    this.loadedModels.delete(key)
    return true
  }

  /**
   * Get list of loaded models
   */
  getLoadedModels(): LoadedModel[] {
    return Array.from(this.loadedModels.values())
  }

  /**
   * Check if model is loaded
   */
  isModelLoaded(modelId: string, backend?: InferenceBackend): boolean {
    const key = `${modelId}-${backend || 'auto'}`
    return this.loadedModels.has(key)
  }

  /**
   * Get available backends
   */
  getAvailableBackends(): InferenceBackend[] {
    return [...this.availableBackends]
  }

  /**
   * Get engine info
   */
  getEngineInfo(): EngineInfo {
    return {
      initialized: this.initialized,
      availableBackends: this.availableBackends,
      currentBackend: this.backend,
      loadedModels: this.loadedModels.size,
      webgpuSupported: this.availableBackends.includes('webgpu'),
      wasmSupported: this.availableBackends.includes('wasm'),
    }
  }
}

// Type definitions for loaded models
interface LoadedModel {
  id: string
  type: 'onnx' | 'transformers' | 'gguf'
  backend: InferenceBackend
  loadTime: number
}

interface LoadedONNXModel extends LoadedModel {
  type: 'onnx'
  session: ort.InferenceSession
  inputNames: string[]
  outputNames: string[]
}

interface LoadedTransformersModel extends LoadedModel {
  type: 'transformers'
  model: PreTrainedModel
  tokenizer: PreTrainedTokenizer
  device: string
}

interface EngineInfo {
  initialized: boolean
  availableBackends: InferenceBackend[]
  currentBackend: InferenceBackend
  loadedModels: number
  webgpuSupported: boolean
  wasmSupported: boolean
}

// Export singleton instance getter
export const browserInference = BrowserInferenceEngine.getInstance()

// Convenience functions
export async function initializeInference(backend?: InferenceBackend): Promise<void> {
  await browserInference.initialize({ backend })
}

export async function loadModel(modelInfo: ModelInfo, options?: InferenceOptions): Promise<LoadedModel> {
  return browserInference.loadModel(modelInfo, options)
}

export async function runInference(
  modelId: string,
  inputs: any,
  options?: InferenceOptions
): Promise<InferenceResult> {
  return browserInference.runInference(modelId, inputs, options)
}

export function unloadModel(modelId: string, backend?: InferenceBackend): boolean {
  return browserInference.unloadModel(modelId, backend)
}

export function getInferenceEngineInfo(): EngineInfo {
  return browserInference.getEngineInfo()
}