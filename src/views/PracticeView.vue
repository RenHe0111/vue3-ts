<script setup lang="ts">
import { ref, computed, reactive, watch, onMounted } from 'vue'
import {
  type Message,
  type MessageRole,
  type MessageStatus,
  type Conversation,
  type LoadingStatus,
  fetchMessages,
  mockChat,
  makeRequest,
} from '@/types/chat'

// 消息列表：一开始是空数组，所以要写清楚里面装 Message
const messages = ref<Message[]>([])

// 输入框里的文字
const input = ref('')

// 增：造一条消息 → push 进列表 → 把这条返回（send() 要用它的 id 改状态）
function addMessage(content: string, role: MessageRole): Message {
  const msg: Message = { id: Date.now(), role, content, status: 'sent' }
  messages.value.push(msg)
  return msg
}

// 删：filter 返回新数组，必须重新赋值给 messages.value
function deleteMessage(id: number) {
  messages.value = messages.value.filter((item) => item.id !== id)
}

// 改：从 messages.value 里 find 出来再改（改的是 Vue 盯着的那份，页面才会更新）
function updateMessageStatus(id: number, next: MessageStatus) {
  const target = messages.value.find((item) => item.id === id)
  if (target) target.status = next
}

const chat = reactive<{ conversations: Conversation[]; currentId: number | null }>({
  conversations: [],
  currentId: null,
})
const currentConversation = computed<Conversation | null>(() => {
  return chat.conversations.find((item) => item.id === chat.currentId) ?? null
})

const currentTitle = computed<string>(() => currentConversation.value?.title ?? '新对话')
const status = ref<LoadingStatus>('idle')

async function send() {
  if (!input.value) return
  const text = input.value // 先存下来，下一步要清空输入框
  input.value = ''
  status.value = 'loading'

  const userMsg = addMessage(text, 'user') // 默认是 sent
  updateMessageStatus(userMsg.id, 'sending') // 用户消息先标成发送中

  try {
    if (text === '失败') throw new Error('测试失败')
    const res = await mockChat(makeRequest(text))
    updateMessageStatus(userMsg.id, 'sent')
    addMessage(res.message.content, res.message.role) // AI 回复，默认 sent
    status.value = 'success'
  } catch (e) {
    console.log(e)
    updateMessageStatus(userMsg.id, 'error')
    status.value = 'error'
  }
}

async function retryMessage(msg: Message) {
  // 在这里填
  updateMessageStatus(msg.id, 'sending')
  try {
    const res = await mockChat(makeRequest(msg.content))
    updateMessageStatus(msg.id, 'sent')   // 补这一行
    addMessage(res.message.content, res.message.role)
  } catch (e) {
    console.log(e)
    updateMessageStatus(msg.id, 'error')
  }
}
function clearMessages() {
  messages.value = []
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
  firstMessage.value = (await getFirstMessage()) ?? null
}


watch(() => chat.currentId, (newId, oldId) => {
  console.log('换会话了', oldId, '→', newId)
  if(newId === null) return
  messages.value = []
  load()
})


onMounted(() => {
  load()
})
</script>

<template>
  <div class="practice">
    <h1>练习页</h1>
    <p>{{ currentTitle }}</p>
    <p v-if="status === 'error'">加载失败</p>
    <p>{{ status }}</p>
    <ul>
      <li v-for="m in messages" :key="m.id">
        {{ showId(m.id) }} {{ m.role }}：{{ m.content }}
        <span v-if="m.status">（{{ m.status }}）</span>
        <button @click="deleteMessage(m.id)">删除</button>
        <button v-if="m.status === 'error'" @click="retryMessage(m)">重新发送</button>
      </li>
    </ul>
    <p v-if="firstMessage">第一条消息：{{ firstMessage.content }}</p>
    <button @click="chat.currentId = 1">会话 1</button>
    <button @click="chat.currentId = 2">会话 2</button>
    <input v-model="input" placeholder="输入一句话" @keyup.enter="send" />
    <button @click="send">发送</button>
    <button @click="clearMessages">清空对话</button>
    <button @click="pickFirst">获取第一条消息</button>
  </div>
</template>

<style scoped>
.practice {
  padding: 20px;
}
</style>