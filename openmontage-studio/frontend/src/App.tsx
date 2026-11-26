import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Dashboard } from './pages/Dashboard'
import { AIChat } from './pages/AIChat'
import { ImageGeneration } from './pages/ImageGeneration'
import { VideoGeneration } from './pages/VideoGeneration'
import { AudioGeneration } from './pages/AudioGeneration'
import { ModelLibrary } from './pages/ModelLibrary'
import { LocalAIManager } from './pages/LocalAIManager'
import { ComfyUIWorkflows } from './pages/ComfyUIWorkflows'
import { JobQueue } from './pages/JobQueue'
import { History } from './pages/History'
import { AssetLibrary } from './pages/AssetLibrary'
import { ProviderManager } from './pages/ProviderManager'
import { DeviceDiagnostics } from './pages/DeviceDiagnostics'
import { Settings } from './pages/Settings'
import { useTheme } from './hooks/useTheme'
import { PerformanceMonitor } from './components/PerformanceMonitor'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/chat" element={<AIChat />} />
      <Route path="/generate/image" element={<ImageGeneration />} />
      <Route path="/generate/video" element={<VideoGeneration />} />
      <Route path="/generate/audio" element={<AudioGeneration />} />
      <Route path="/models" element={<ModelLibrary />} />
      <Route path="/local-ai" element={<LocalAIManager />} />
      <Route path="/comfyui" element={<ComfyUIWorkflows />} />
      <Route path="/jobs" element={<JobQueue />} />
      <Route path="/history" element={<History />} />
      <Route path="/assets" element={<AssetLibrary />} />
      <Route path="/providers" element={<ProviderManager />} />
      <Route path="/diagnostics" element={<DeviceDiagnostics />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  const { initializeTheme } = useTheme()

  // Initialize theme on app start
  React.useEffect(() => {
    initializeTheme()
  }, [initializeTheme])

  return (
    <Layout>
      <AppRoutes />
      <PerformanceMonitor />
    </Layout>
  )
}