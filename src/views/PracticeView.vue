<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  type Message,
  type LoadingStatus,
  fetchMessages,
  mockChat,
  makeRequest,
} from '@/types/chat'
import { storeToRefs } from 'pinia'
import MessageItem from '@/components/MessageItem.vue'
import { useChatStore } from '@/stores/chat'

const chatStore = useChatStore()
const { currentTitle } = storeToRefs(chatStore)

// 输入框里的文字
const input = ref('')

const status = ref<LoadingStatus>('idle')

async function send() {
  if (!input.value) return
  const text = input.value // 先存下来，下一步要清空输入框
  input.value = ''
  status.value = 'loading'

  const userMsg = chatStore.addMessage(text, 'user') // 默认是 sent
  chatStore.updateMessageStatus(userMsg.id, 'sending') // 用户消息先标成发送中

  try {
    if (text === '失败') throw new Error('测试失败')
    const res = await mockChat(makeRequest(text))
    chatStore.updateMessageStatus(userMsg.id, 'sent')
    chatStore.addMessage(res.message.content, res.message.role) // AI 回复，默认 sent
    status.value = 'success'
  } catch (e) {
    console.log(e)
    chatStore.updateMessageStatus(userMsg.id, 'error')
    status.value = 'error'
  }
}

async function retryMessage(msg: Message) {
  // 在这里填
  chatStore.updateMessageStatus(msg.id, 'sending')
  try {
    const res = await mockChat(makeRequest(msg.content))
    chatStore.updateMessageStatus(msg.id, 'sent')   // 补这一行
    chatStore.addMessage(res.message.content, res.message.role)
  } catch (e) {
    console.log(e)
    chatStore.updateMessageStatus(msg.id, 'error')
  }
}

async function load() {
  status.value = 'loading'
  try {
    const data = await fetchMessages()
    chatStore.messages = data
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


watch(() => chatStore.currentId, (newId, oldId) => {
  console.log('换会话了', oldId, '→', newId)
  if(newId === null) return
  chatStore.messages = []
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
  chatStore.setCurrentId(idFromRoute())
})
onMounted(() => {
  chatStore.setCurrentId(idFromRoute())
})
</script>

<template>
  <div class="practice">
    <h1>练习页</h1>
    <p>{{ currentTitle }}</p>
    <p v-if="status === 'error'">加载失败</p>
    <p>{{ status }}</p>
    <ul>
      <MessageItem v-for="m in chatStore.messages" :key="m.id" :message="m" @delete="chatStore.deleteMessage" @retry="retryMessage" />
    </ul>
    <p v-if="firstMessage">第一条消息：{{ firstMessage.content }}</p>
    <button @click="goTo(1)">会话 1</button>
    <button @click="goTo(2)">会话 2</button>
    <input v-model="input" placeholder="输入一句话" @keyup.enter="send" />
    <button @click="send">发送</button>
    <button @click="chatStore.clearMessages">清空对话</button>
    <button @click="pickFirst">获取第一条消息</button>
  </div>
</template>

<style scoped>
.practice {
  padding: 20px;
}
</style>