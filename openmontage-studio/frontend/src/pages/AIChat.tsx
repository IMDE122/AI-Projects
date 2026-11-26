import { useState, useRef, useEffect } from 'react'
import { Send, Mic, Paperclip, Smile, X, Copy, Regenerate, ThumbsUp, ThumbsDown } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { useToast, toast } from '../components/Toaster'
import { useInference } from '../hooks/useInference'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  model?: string
  tokens?: number
}

const examplePrompts = [
  'Explain quantum computing in simple terms',
  'Write a Python script to resize images',
  'Create a marketing plan for a new AI product',
  'Help me debug this JavaScript error',
  'Summarize the key points of this article',
]

export function AIChat() {
  const { toast } = useToast()
  const { runInference, loadModel, isModelLoaded, availableModels, isLoading: modelLoading } = useInference()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [selectedModel, setSelectedModel] = useState('llama-3.2-3b-instruct')
  const [showModelSelector, setShowModelSelector] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`
    }
  }, [input])

  const textModels = availableModels.filter(m => m.taskType === 'text-generation')

  const handleSend = async () => {
    if (!input.trim() || isGenerating) return

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input,
      timestamp: new Date().toISOString(),
    }

    setMessages(prev => [...prev, userMessage])
    const userInput = input
    setInput('')
    setIsGenerating(true)

    try {
      // Check if model is loaded
      if (!isModelLoaded(selectedModel)) {
        toast.info(`Loading ${selectedModel}...`)
        await loadModel(textModels.find(m => m.id === selectedModel) || textModels[0])
      }

      const result = await runInference(selectedModel, {
        text: userInput,
        max_tokens: 512,
        temperature: 0.7,
        top_p: 0.9,
      })

      if (result.success) {
        const assistantMessage: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: result.output?.text || result.output || 'No response generated',
          timestamp: new Date().toISOString(),
          model: selectedModel,
          tokens: result.metadata?.tokensGenerated,
        }
        setMessages(prev => [...prev, assistantMessage])
      } else {
        toast.error(result.error || 'Generation failed')
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to generate response')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content)
    toast.success('Copied to clipboard')
  }

  const regenerateMessage = (index: number) => {
    if (index === 0) return
    const userMsg = messages[index - 1]
    if (userMsg.role !== 'user') return

    setMessages(prev => prev.slice(0, index))
    setInput(userMsg.content)
    handleSend()
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <MessageSquare className="size-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">AI Chat</h1>
            <p className="text-xs text-muted-foreground">Local AI assistant powered by {selectedModel}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowModelSelector(!showModelSelector)}
            startIcon={<Cpu className="size-3" />}
          >
            {textModels.find(m => m.id === selectedModel)?.name || selectedModel}
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setMessages([])}>
            <X className="size-4" />
          </Button>
        </div>
      </div>

      {/* Model Selector Dropdown */}
      {showModelSelector && (
        <div className="absolute right-4 top-14 z-50 w-64 card p-2 shadow-lg border border-border animate-in">
          <p className="px-2 py-1 text-xs font-medium text-muted-foreground">Select Model</p>
          {textModels.map(model => (
            <button
              key={model.id}
              onClick={() => { setSelectedModel(model.id); setShowModelSelector(false); }}
              className={`w-full px-3 py-2 text-sm rounded-lg transition-colors text-left ${
                selectedModel === model.id ? 'bg-primary/10 text-primary' : 'hover:bg-accent'
              }`}
            >
              <div className="font-medium">{model.name}</div>
              <div className="text-xs text-muted-foreground">{model.parameterCount} • {model.quantization}</div>
            </button>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <MessageSquare className="size-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">Start a conversation</h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              Ask questions, get help with code, write content, or just chat with the AI.
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {examplePrompts.map((prompt, i) => (
                <Button
                  key={i}
                  variant="outline"
                  size="sm"
                  onClick={() => { setInput(prompt); handleSend(); }}
                >
                  {prompt}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <MessageBubble
                key={message.id}
                message={message}
                index={index}
                onCopy={() => copyMessage(message.content)}
                onRegenerate={() => regenerateMessage(index)}
                isLast={index === messages.length - 1}
              />
            ))}
            <div ref={messagesEndRef} />
            {isGenerating && (
              <div className="flex items-center gap-2 px-4 py-2 text-muted-foreground">
                <div className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                <span className="text-sm">Generating...</span>
              </div>
            )}
          </>
        )}

      {/* Input */}
      <div className="p-4 border-t border-border">
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message AI..."
              className="textarea w-full pr-12"
              rows={1}
              disabled={isGenerating || modelLoading}
            />
            {modelLoading && (
              <div className="absolute right-3 bottom-3 text-xs text-muted-foreground">
                Loading model...
              </div>
            )}
          </div>
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!input.trim() || isGenerating || modelLoading}
            className="h-10"
          >
            <Send className="size-5" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Press Enter to send • Shift+Enter for new line • Model runs locally in browser
        </p>
      </div>
    </div>
  )
}

function MessageBubble({ message, index, onCopy, onRegenerate, isLast }: any) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isUser ? 'bg-primary/10' : 'bg-muted'}`}>
        {isUser ? (
          <User className="size-4 text-primary" />
        ) : (
          <Cpu className="size-4 text-muted-foreground" />
        )}
      </div>
      <div className={`flex-1 max-w-[80%] ${isUser ? 'text-right' : ''}`}>
        <div className={`inline-block px-4 py-2 rounded-2xl ${isUser ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
        <div className="flex items-center gap-2 mt-1 px-1">
          <span className="text-xs text-muted-foreground">
            {new Date(message.timestamp).toLocaleTimeString()}
          </span>
          {message.model && (
            <Badge variant="secondary" className="text-xs">
              {message.model}
            </Badge>
          )}
          {message.tokens && (
            <Badge variant="secondary" className="text-xs">
              {message.tokens} tokens
            </Badge>
          )}
          {!isUser && (
            <div className="flex items-center gap-1 ml-auto">
              <Button variant="ghost" size="icon" onClick={onCopy} title="Copy">
                <Copy className="size-3" />
              </Button>
              <Button variant="ghost" size="icon" onClick={onRegenerate} title="Regenerate">
                <RotateCcw className="size-3" />
              </Button>
              <Button variant="ghost" size="icon" title="Good response">
                <ThumbsUp className="size-3" />
              </Button>
              <Button variant="ghost" size="icon" title="Bad response">
                <ThumbsDown className="size-3" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

