<script setup lang="ts">
import { ref, computed } from 'vue'
import { type Message, type Conversation, type LoadingStatus, fetchMessages, mockChat, makeRequest } from '@/types/chat'

// 消息列表：一开始是空数组，所以要写清楚里面装 Message
const messages = ref<Message[]>([])

// 输入框里的文字
const input = ref('')

// TODO：在这里写 addMessage(content: string)
// 往 messages 里追加一条用户消息，id 用 Date.now()
function addMessage(content: string) {
  messages.value.push({
    id: Date.now(),
    role: 'user',
    content,
  })
}

const conversations = ref<Conversation[]>([])
const currentId = ref<number | null>(null)

const currentConversation = computed<Conversation | null>(() => {
  return conversations.value.find(item => item.id === currentId.value) ?? null
})

const currentTitle = computed<string>(() => currentConversation.value?.title ?? '新对话')
const status = ref<LoadingStatus>('idle')
async function send() {
  if (!input.value) return
  const text = input.value          // 先存下来，下一步要清空输入框
  status.value = 'loading'
  addMessage(text)
  input.value = ''
  const res = await mockChat(makeRequest(text))
  messages.value.push({
    id: Date.now(),
    role: 'assistant',
    content: res.message.content,
  })
  status.value = 'success'
}


function showId(id: number | string) {
  if (typeof id === 'string') {
    return id.toUpperCase()
  }
  return String(id)
}

async function load() {
  status.value = 'loading'
  try {
    const data = await fetchMessages()
    messages.value = data
    status.value = 'success'
  } catch (e) {
    console.log(e)
    status.value = 'error'
  }
}

const firstMessage = ref<Message | null>(null)

// async function getFirstMessage(): Promise<Message | null> {
//   firstMessage.value = messages.value[0] ?? null
//   return firstMessage.value
// }
async function getFirstMessage(): Promise<Message | undefined> {
  try {
    const list = await fetchMessages()
    return list[0]
  } catch (e) {
    console.log(e)
    return undefined
  }
}

async function pickFirst() {
  firstMessage.value = await getFirstMessage() ?? null
}
load()
</script>

<template>
  <div class="practice">
    <h1>练习页</h1>
    <p>{{ currentTitle }}</p>
    <p v-if="status === 'error'">加载失败</p>
    <p>{{ status }}</p>
    <ul>
      <li v-for="m in messages" :key="m.id">{{ showId(m.id) }} {{ m.role }}：{{ m.content }}</li>
    </ul>
    <p v-if="firstMessage">第一条消息：{{ firstMessage.content }}</p>
    <input v-model="input" placeholder="输入一句话" @keyup.enter="send" />
    <button @click="send">发送</button>
    <button @click="pickFirst">获取第一条消息</button>
  </div>
</template>

<style scoped>
.practice {
  padding: 20px;
}
</style>