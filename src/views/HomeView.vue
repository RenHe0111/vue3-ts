<!-- <script setup lang="ts">
import TheWelcome from '../components/TheWelcome.vue'
</script> -->
<script setup lang="ts">
import { ref, computed } from 'vue'

const count = ref<number>(0)              // 相当于 data 里的 count
const doubled = computed(() => count.value * 2)
function add(step: number) {              // 相当于 methods
  count.value += step                     // script 里要写 .value，模板里不用
}
</script>

<template>
  <div>
    <h1>Count: {{ count }}</h1>
    <p>Doubled: {{ doubled }}</p>
    <button @click="add(1)">Add 1</button>
    <button @click="add(2)">Add 2</button>
  </div>
</template>
