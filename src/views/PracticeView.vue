<script setup lang="ts">
import { ref, computed, reactive, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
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
import MessageItem from '@/components/MessageItem.vue'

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

const route = useRoute()
const router = useRouter()  


function idFromRoute(): number | null {
const raw = route.params.id
  if (typeof raw === 'string') {
    const id = Number(raw)
    if (isNaN(id)) return null
    return id
  } else {
    return null
  }
}
function goTo(id: number) {
  router.push({ name: 'practice', params: { id } })
}
watch(() => route.params.id, (newId, oldId) => {
  if (newId === oldId) return
  chat.currentId = idFromRoute()
})
onMounted(() => {
  chat.currentId = idFromRoute()
})
</script>

<template>
  <div class="practice">
    <h1>练习页</h1>
    <p>{{ currentTitle }}</p>
    <p v-if="status === 'error'">加载失败</p>
    <p>{{ status }}</p>
    <ul>
      <MessageItem v-for="m in messages" :key="m.id" :message="m" @delete="deleteMessage" @retry="retryMessage" />
    </ul>
    <p v-if="firstMessage">第一条消息：{{ firstMessage.content }}</p>
    <button @click="goTo(1)">会话 1</button>
    <button @click="goTo(2)">会话 2</button>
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