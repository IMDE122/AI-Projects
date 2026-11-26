/**
 * Browser Model Registry for IMDE AI Studio.
 *
 * Manages model metadata, compatibility, and discovery for browser-based inference.
 */

export interface BrowserModelInfo {
  id: string
  name: string
  format: 'onnx' | 'transformers' | 'gguf'
  taskType: 'text-generation' | 'text-to-image' | 'image-to-image' | 'text-to-video' | 'image-to-video' | 'embedding'
  architecture: string
  quantization?: string
  parameterCount: string
  sizeMB: number
  minMemoryMB: number
  supportsWebGPU: boolean
  supportsWASM: boolean
  downloadUrl: string
  modelId?: string // For Transformers.js (e.g., "Xenova/llama-3.2-3b-instruct")
  license: string
  description: string
  tags: string[]
  // Compatibility
  requiredWebGPUFeatures?: string[]
  wasmSimdRequired?: boolean
  wasmThreadsRequired?: boolean
}

/**
 * Predefined model registry for browser inference
 */
export const BROWSER_MODEL_REGISTRY: BrowserModelInfo[] = [
  // Text Generation Models (Transformers.js)
  {
    id: 'llama-3.2-3b-instruct',
    name: 'Llama 3.2 3B Instruct',
    format: 'transformers',
    taskType: 'text-generation',
    architecture: 'llama',
    quantization: 'q4f16',
    parameterCount: '3B',
    sizeMB: 2048,
    minMemoryMB: 4096,
    supportsWebGPU: true,
    supportsWASM: true,
    downloadUrl: 'https://huggingface.co/Xenova/Llama-3.2-3B-Instruct',
    modelId: 'Xenova/Llama-3.2-3B-Instruct',
    license: 'Apache-2.0',
    description: 'Fast 3B parameter model for chat and instruction following',
    tags: ['chat', 'instruction', 'fast', 'multilingual'],
  },
  {
    id: 'phi-3.5-mini-instruct',
    name: 'Phi-3.5 Mini Instruct',
    format: 'transformers',
    taskType: 'text-generation',
    architecture: 'phi',
    quantization: 'q4f16',
    parameterCount: '3.8B',
    sizeMB: 2300,
    minMemoryMB: 4096,
    supportsWebGPU: true,
    supportsWASM: true,
    downloadUrl: 'https://huggingface.co/Xenova/Phi-3.5-mini-instruct',
    modelId: 'Xenova/Phi-3.5-mini-instruct',
    license: 'MIT',
    description: 'Microsoft\'s efficient 3.8B model with strong reasoning',
    tags: ['chat', 'reasoning', 'coding', 'multilingual'],
  },
  {
    id: 'gemma-2-2b-it',
    name: 'Gemma 2 2B Instruct',
    format: 'transformers',
    taskType: 'text-generation',
    architecture: 'gemma',
    quantization: 'q4f16',
    parameterCount: '2B',
    sizeMB: 1500,
    minMemoryMB: 3072,
    supportsWebGPU: true,
    supportsWASM: true,
    downloadUrl: 'https://huggingface.co/Xenova/gemma-2-2b-it',
    modelId: 'Xenova/gemma-2-2b-it',
    license: 'Gemma License',
    description: 'Google\'s lightweight 2B instruction-tuned model',
    tags: ['chat', 'efficient', 'google'],
  },
  {
    id: 'qwen2.5-1.5b-instruct',
    name: 'Qwen 2.5 1.5B Instruct',
    format: 'transformers',
    taskType: 'text-generation',
    architecture: 'qwen',
    quantization: 'q4f16',
    parameterCount: '1.5B',
    sizeMB: 1000,
    minMemoryMB: 2048,
    supportsWebGPU: true,
    supportsWASM: true,
    downloadUrl: 'https://huggingface.co/Xenova/Qwen2.5-1.5B-Instruct',
    modelId: 'Xenova/Qwen2.5-1.5B-Instruct',
    license: 'Apache-2.0',
    description: 'Ultra-lightweight multilingual model',
    tags: ['chat', 'multilingual', 'tiny', 'fast'],
  },
  {
    id: 'smollm2-1.7b-instruct',
    name: 'SmolLM2 1.7B Instruct',
    format: 'transformers',
    taskType: 'text-generation',
    architecture: 'smollm',
    quantization: 'q4f16',
    parameterCount: '1.7B',
    sizeMB: 1100,
    minMemoryMB: 2048,
    supportsWebGPU: true,
    supportsWASM: true,
    downloadUrl: 'https://huggingface.co/Xenova/SmolLM2-1.7B-Instruct',
    modelId: 'Xenova/SmolLM2-1.7B-Instruct',
    license: 'Apache-2.0',
    description: 'Hugging Face\'s compact multilingual model',
    tags: ['chat', 'multilingual', 'compact'],
  },

  // Embedding Models
  {
    id: 'all-minilm-l6-v2',
    name: 'All-MiniLM-L6-v2',
    format: 'transformers',
    taskType: 'embedding',
    architecture: 'bert',
    parameterCount: '22M',
    sizeMB: 90,
    minMemoryMB: 512,
    supportsWebGPU: true,
    supportsWASM: true,
    downloadUrl: 'https://huggingface.co/Xenova/all-MiniLM-L6-v2',
    modelId: 'Xenova/all-MiniLM-L6-v2',
    license: 'Apache-2.0',
    description: 'Fast sentence embeddings for semantic search',
    tags: ['embedding', 'semantic-search', 'retrieval', 'tiny'],
  },
  {
    id: 'bge-small-en-v1.5',
    name: 'BGE Small EN v1.5',
    format: 'transformers',
    taskType: 'embedding',
    architecture: 'bert',
    parameterCount: '33M',
    sizeMB: 130,
    minMemoryMB: 512,
    supportsWebGPU: true,
    supportsWASM: true,
    downloadUrl: 'https://huggingface.co/Xenova/bge-small-en-v1.5',
    modelId: 'Xenova/bge-small-en-v1.5',
    license: 'MIT',
    description: 'High-quality English embeddings',
    tags: ['embedding', 'retrieval', 'english'],
  },

  // Image Generation Models (ONNX)
  {
    id: 'stable-diffusion-xl-base',
    name: 'Stable Diffusion XL Base',
    format: 'onnx',
    taskType: 'text-to-image',
    architecture: 'stable-diffusion',
    parameterCount: '2.6B',
    sizeMB: 6500,
    minMemoryMB: 8192,
    supportsWebGPU: true,
    supportsWASM: true,
    wasmSimdRequired: true,
    downloadUrl: 'https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/tree/main/onnx',
    license: 'OpenRAIL-M',
    description: 'High-quality text-to-image generation',
    tags: ['image', 'sdxl', 'text-to-image', 'high-quality'],
  },
  {
    id: 'stable-diffusion-2.1',
    name: 'Stable Diffusion 2.1',
    format: 'onnx',
    taskType: 'text-to-image',
    architecture: 'stable-diffusion',
    parameterCount: '860M',
    sizeMB: 2200,
    minMemoryMB: 4096,
    supportsWebGPU: true,
    supportsWASM: true,
    downloadUrl: 'https://huggingface.co/stabilityai/stable-diffusion-2-1/tree/main/onnx',
    license: 'OpenRAIL-M',
    description: 'Efficient text-to-image generation',
    tags: ['image', 'stable-diffusion', 'text-to-image'],
  },
  {
    id: 'flux-schnell-onnx',
    name: 'FLUX.1 Schnell (ONNX)',
    format: 'onnx',
    taskType: 'text-to-image',
    architecture: 'flux',
    parameterCount: '12B',
    sizeMB: 12000,
    minMemoryMB: 12288,
    supportsWebGPU: true,
    supportsWASM: false,
    requiredWebGPUFeatures: ['timestamp-query', 'depth-clip-control'],
    downloadUrl: 'https://huggingface.co/black-forest-labs/FLUX.1-schnell/tree/main/onnx',
    license: 'Apache-2.0',
    description: 'Fast FLUX variant for quick generation',
    tags: ['image', 'flux', 'fast', 'text-to-image'],
  },

  // ONNX Models for Image-to-Image
  {
    id: 'controlnet-canny-sdxl',
    name: 'ControlNet Canny SDXL',
    format: 'onnx',
    taskType: 'image-to-image',
    architecture: 'controlnet',
    parameterCount: '1.4B',
    sizeMB: 3500,
    minMemoryMB: 8192,
    supportsWebGPU: true,
    supportsWASM: false,
    downloadUrl: 'https://huggingface.co/diffusers/controlnet-canny-sdxl-1.0/tree/main/onnx',
    license: 'OpenRAIL-M',
    description: 'Structure-guided image generation with Canny edges',
    tags: ['image-to-image', 'controlnet', 'canny', 'sdxl'],
  },
]

/**
 * Model Registry class for managing browser-compatible models
 */
export class BrowserModelRegistry {
  private models: Map<string, BrowserModelInfo> = new Map()
  private compatibilityCache: Map<string, ModelCompatibility> = new Map()

  constructor() {
    // Load default registry
    for (const model of BROWSER_MODEL_REGISTRY) {
      this.models.set(model.id, model)
    }
  }

  /**
   * Get all models
   */
  getAllModels(): BrowserModelInfo[] {
    return Array.from(this.models.values())
  }

  /**
   * Get models by task type
   */
  getModelsByTask(taskType: BrowserModelInfo['taskType']): BrowserModelInfo[] {
    return this.getAllModels().filter(m => m.taskType === taskType)
  }

  /**
   * Get models by format
   */
  getModelsByFormat(format: BrowserModelInfo['format']): BrowserModelInfo[] {
    return this.getAllModels().filter(m => m.format === format)
  }

  /**
   * Get a specific model
   */
  getModel(id: string): BrowserModelInfo | undefined {
    return this.models.get(id)
  }

  /**
   * Search models
   */
  search(query: string): BrowserModelInfo[] {
    const lowerQuery = query.toLowerCase()
    return this.getAllModels().filter(model =>
      model.name.toLowerCase().includes(lowerQuery) ||
      model.id.toLowerCase().includes(lowerQuery) ||
      model.architecture.toLowerCase().includes(lowerQuery) ||
      model.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
      model.description.toLowerCase().includes(lowerQuery)
    )
  }

  /**
   * Get recommended models for current device
   */
  async getRecommendedModels(deviceInfo: DeviceCapabilities): Promise<BrowserModelInfo[]> {
    const models = this.getAllModels()
    const recommendations: { model: BrowserModelInfo; score: number }[] = []

    for (const model of models) {
      const compatibility = await this.checkCompatibility(model, deviceInfo)
      if (compatibility.compatible) {
        recommendations.push({ model, score: compatibility.score })
      }
    }

    // Sort by score descending
    recommendations.sort((a, b) => b.score - a.score)
    return recommendations.map(r => r.model)
  }

  /**
   * Check model compatibility with device
   */
  async checkCompatibility(model: BrowserModelInfo, device: DeviceCapabilities): Promise<ModelCompatibility> {
    const cacheKey = `${model.id}-${device.category}-${device.gpu_vram_mb}-${device.available_memory_mb}`

    if (this.compatibilityCache.has(cacheKey)) {
      return this.compatibilityCache.get(cacheKey)!
    }

    const issues: string[] = []
    const warnings: string[] = []
    let score = 100

    // Check memory
    if (device.available_memory_mb < model.minMemoryMB) {
      issues.push(`Insufficient RAM: need ${model.minMemoryMB}MB, have ${device.available_memory_mb}MB`)
      score -= 50
    } else if (device.available_memory_mb < model.minMemoryMB * 1.5) {
      warnings.push(`Low RAM headroom: ${device.available_memory_mb}MB available vs ${model.minMemoryMB}MB required`)
      score -= 10
    }

    // Check GPU/WebGPU
    if (model.supportsWebGPU && !device.webgpu_supported) {
      if (model.supportsWASM) {
        warnings.push('WebGPU not supported, will use WASM fallback (slower)')
        score -= 20
      } else {
        issues.push('WebGPU required but not supported')
        score -= 50
      }
    }

    // Check WASM features
    if (model.wasmSimdRequired && !device.wasm_simd) {
      issues.push('WASM SIMD required but not supported')
      score -= 30
    }

    if (model.wasmThreadsRequired && !device.wasm_threads) {
      warnings.push('WASM threads not supported, reduced performance')
      score -= 10
    }

    // Check WebGPU features
    if (model.requiredWebGPUFeatures && device.webgpu_supported) {
      // Would need to check actual adapter features
      // For now, just warn
      warnings.push('Requires specific WebGPU features')
      score -= 5
    }

    // Platform-specific bonuses
    if (device.category === 'android' && model.format === 'transformers') {
      score += 10 // Transformers.js works well on Android
    }

    // Size bonus
    if (model.sizeMB < 500) {
      score += 10 // Tiny models are great for browser
    } else if (model.sizeMB > 5000) {
      score -= 10 // Large models need more resources
    }

    const compat: ModelCompatibility = {
      compatible: issues.length === 0,
      score: Math.max(0, score),
      issues,
      warnings,
      recommendedBackend: this.getRecommendedBackend(model, device),
      estimatedPerformance: this.estimatePerformance(model, device),
    }

    this.compatibilityCache.set(cacheKey, compat)
    return compat
  }

  /**
   * Get recommended backend for model on device
   */
  private getRecommendedBackend(model: BrowserModelInfo, device: DeviceCapabilities): 'webgpu' | 'wasm' {
    if (model.supportsWebGPU && device.webgpu_supported) {
      return 'webgpu'
    }
    if (model.supportsWASM) {
      return 'wasm'
    }
    return 'wasm' // fallback
  }

  /**
   * Estimate relative performance
   */
  private estimatePerformance(model: BrowserModelInfo, device: DeviceCapabilities): 'excellent' | 'good' | 'fair' | 'poor' {
    let perfScore = 100

    // Memory headroom
    const memRatio = device.available_memory_mb / model.minMemoryMB
    if (memRatio >= 3) perfScore += 20
    else if (memRatio >= 2) perfScore += 10
    else if (memRatio < 1.5) perfScore -= 30

    // GPU acceleration
    if (model.supportsWebGPU && device.webgpu_supported) {
      perfScore += 30
    } else if (model.supportsWebGPU && !device.webgpu_supported) {
      perfScore -= 20
    }

    // WASM features
    if (model.wasmSimdRequired && device.wasm_simd) perfScore += 10
    if (model.wasmThreadsRequired && device.wasm_threads) perfScore += 10

    // Model size
    if (model.sizeMB > 5000) perfScore -= 15

    if (perfScore >= 120) return 'excellent'
    if (perfScore >= 90) return 'good'
    if (perfScore >= 60) return 'fair'
    return 'poor'
  }

  /**
   * Add custom model
   */
  addModel(model: BrowserModelInfo): void {
    this.models.set(model.id, model)
    this.compatibilityCache.clear()
  }

  /**
   * Remove model
   */
  removeModel(id: string): boolean {
    const result = this.models.delete(id)
    this.compatibilityCache.clear()
    return result
  }

  /**
   * Get registry statistics
   */
  getStats(): RegistryStats {
    const models = this.getAllModels()
    const byTask: Record<string, number> = {}
    const byFormat: Record<string, number> = {}
    const byArchitecture: Record<string, number> = {}

    for (const model of models) {
      byTask[model.taskType] = (byTask[model.taskType] || 0) + 1
      byFormat[model.format] = (byFormat[model.format] || 0) + 1
      byArchitecture[model.architecture] = (byArchitecture[model.architecture] || 0) + 1
    }

    return {
      totalModels: models.length,
      byTask,
      byFormat,
      byArchitecture,
      totalSizeMB: models.reduce((sum, m) => sum + m.sizeMB, 0),
      webgpuModels: models.filter(m => m.supportsWebGPU).length,
      wasmModels: models.filter(m => m.supportsWASM).length,
    }
  }
}

/**
 * Device capabilities for compatibility checking
 */
export interface DeviceCapabilities {
  category: 'android' | 'ios' | 'desktop' | 'unknown'
  webgpu_supported: boolean
  webgpu_adapter?: string
  wasm_simd: boolean
  wasm_threads: boolean
  available_memory_mb: number
  total_memory_mb: number
  gpu_vram_mb: number
}

/**
 * Model compatibility result
 */
export interface ModelCompatibility {
  compatible: boolean
  score: number
  issues: string[]
  warnings: string[]
  recommendedBackend: 'webgpu' | 'wasm'
  estimatedPerformance: 'excellent' | 'good' | 'fair' | 'poor'
}

/**
 * Registry statistics
 */
export interface RegistryStats {
  totalModels: number
  byTask: Record<string, number>
  byFormat: Record<string, number>
  byArchitecture: Record<string, number>
  totalSizeMB: number
  webgpuModels: number
  wasmModels: number
}

// Singleton instance
let registryInstance: BrowserModelRegistry | null = null

export function getModelRegistry(): BrowserModelRegistry {
  if (!registryInstance) {
    registryInstance = new BrowserModelRegistry()
  }
  return registryInstance
}

// Convenience functions
export function getModelsByTask(taskType: BrowserModelInfo['taskType']): BrowserModelInfo[] {
  return getModelRegistry().getModelsByTask(taskType)
}

export function getModel(id: string): BrowserModelInfo | undefined {
  return getModelRegistry().getModel(id)
}

export function searchModels(query: string): BrowserModelInfo[] {
  return getModelRegistry().search(query)
}

export async function getRecommendedModels(deviceInfo: DeviceCapabilities): Promise<BrowserModelInfo[]> {
  return getModelRegistry().getRecommendedModels(deviceInfo)
}