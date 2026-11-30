import { computed, ref } from 'vue'

export type MessageRole = 'user' | 'assistant'

export interface Message {
  id: number
  role: MessageRole
  content: string
  createdAt?: Date
}

export interface Conversation {
  id: number
  title: string
  messages: Message[]
}
export type LoadingStatus = 'idle' | 'loading' | 'success' | 'error'

export async function fetchMessages(fail = false): Promise<Message[]> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  if (fail) throw new Error('网络出错了')
  return [
    { id: 1, role: 'assistant', content: '你好，我是助手' },
    { id: 2, role: 'user', content: '你好' },
  ]
}

export type ChatRole = 'system' | 'user' | 'assistant'

export interface ChatMessage {        // 发给模型的一条消息
  role: ChatRole
  content: string
}

export interface ChatRequest {        // 前端发给后端的
  messages: ChatMessage[]      // 用小类型拼进来
  conversationId?: number      // 可选：新对话时没有
  stream?: boolean             // 可选：要不要逐字返回
}

export interface ChatResponse {       // 后端返回的
  id: string
  message: ChatMessage
  usage?: { promptTokens: number; completionTokens: number }
}

export function makeRequest(text: string): ChatRequest {
  return {
    messages: [{ role: 'user', content: text }]
  }
}


export async function mockChat(req: ChatRequest): Promise<ChatResponse> {
  await new Promise((resolve) => {
    setTimeout(() => {
      resolve('success')
    }, 500);
  })
  return {
    id: '123',
    message: {
      role: 'assistant',
      content: '你说的是：' + (req.messages[req.messages.length - 1]?.content ?? '')
    }
  }
}

