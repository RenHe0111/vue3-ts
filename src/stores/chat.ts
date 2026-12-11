import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { Conversation, Message , MessageRole , MessageStatus } from '@/types/chat'

export const useChatStore = defineStore('chat', () => {
  const conversations = ref<Conversation[]>([
  { id: 1, title: '会话一：Vue 3 学习', messages: [] },
  { id: 2, title: '会话二：Pinia 练习', messages: [] },
])
  const currentId = ref<number | null>(null)
  const messages = ref<Message[]>([])

  function addMessage( content: string, role: MessageRole) {
    const msg:Message = {
      id: Date.now(),
      role,
      content,
      status: 'sent'
    }
    messages.value.push(msg)
    return msg
  }

  function deleteMessage(id: number) {
    messages.value = messages.value.filter(item => item.id !== id)
  }

  function updateMessageStatus(id: number, next: MessageStatus) {
    const target = messages.value.find(item => item.id === id)
    if (target) {
      target.status = next
    }
  }

  function clearMessages() {
    messages.value = []
  }

  function setCurrentId(id: number | null) {
    currentId.value = id
  }

  const currentConversation = computed<Conversation | null>(() => {
    return conversations.value.find((item) => item.id === currentId.value) ?? null
  })
  const currentTitle = computed<string>(() => currentConversation.value?.title ?? '新对话')
  function addConversation(title: string): Conversation {
    const c: Conversation = { id: Date.now(), title, messages: [] }
    conversations.value.push(c)
    return c
  }

  return { conversations, currentId, setCurrentId, addConversation, currentConversation, currentTitle, messages, addMessage, deleteMessage, updateMessageStatus, clearMessages }
})