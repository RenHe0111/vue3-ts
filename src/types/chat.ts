// ========== 第一组：页面用的（练习页显示的消息） ==========

export type MessageRole = 'system' | 'user' | 'assistant'
export type MessageStatus = 'sending' | 'sent' | 'error'
export type LoadingStatus = 'idle' | 'loading' | 'success' | 'error'

export interface Message {
  id: number
  role: MessageRole
  content: string
  createdAt?: Date
  status?: MessageStatus
}

export interface Conversation {
  id: number
  title: string
  messages: Message[]
}

// ========== 第二组：跟后端/模型打交道用的（只在 send() 里出现） ==========

export type ChatRole = 'system' | 'user' | 'assistant'

export interface ChatMessage {
  role: ChatRole
  content: string
}

export interface ChatRequest {
  messages: ChatMessage[]
  conversationId?: number
  stream?: boolean
}

export interface ChatResponse {
  id: string
  message: ChatMessage
  usage?: { promptTokens: number; completionTokens: number }
}

// ========== 假数据函数（第 4 周换成真接口） ==========

export async function fetchMessages(fail = false): Promise<Message[]> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  if (fail) throw new Error('网络出错了')
  return [
    { id: 1, role: 'assistant', content: '你好，我是助手' },
    { id: 2, role: 'user', content: '你好' },
  ]
}

export function makeRequest(text: string): ChatRequest {
  return {
    messages: [{ role: 'user', content: text }],
  }
}

export async function mockChat(req: ChatRequest): Promise<ChatResponse> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  return {
    id: '123',
    message: {
      role: 'assistant',
      content: '你说的是：' + (req.messages[req.messages.length - 1]?.content ?? ''),
    },
  }
}