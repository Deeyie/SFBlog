<template>
  <div class="search-history-container">
    <div class="search-history-header">
      <h3>搜索历史</h3>
      <span class="clear-history" @click="clearHistory">清空</span>
    </div>
    <div class="search-history-content">
      <div
        v-for="(item, index) in searchHistory"
        :key="index"
        class="history-item"
        @click="handleHistoryClick(item)">
        {{ item }}
      </div>
      <div v-if="searchHistory.length === 0" class="empty-history">
        暂无搜索历史
      </div>
    </div>
    <div class="fold-button" @click="toggleFold">
      {{ isFolded ? '展开' : '收起' }}
      <i
        :class="[
          'el-icon',
          isFolded ? 'el-icon-arrow-down' : 'el-icon-arrow-up'
        ]"></i>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

// 定义props，方便父组件控制显示与否
const props = defineProps({
  visible: {
    type: Boolean,
    default: true
  }
})

// 定义事件，以便通知父组件
const emit = defineEmits(['history-click', 'clear-history'])

const router = useRouter()
const searchHistory = ref<string[]>([])
const isFolded = ref(false)

// 从localStorage加载搜索历史
const loadSearchHistory = () => {
  const history = localStorage.getItem('searchHistory')
  if (history) {
    searchHistory.value = JSON.parse(history)
  }
}

// 处理历史记录点击
const handleHistoryClick = (keyword: string) => {
  emit('history-click', keyword)
  router.push({
    name: 'SearchResults',
    query: { q: keyword }
  })
}

// 清空搜索历史
const clearHistory = () => {
  searchHistory.value = []
  localStorage.setItem('searchHistory', JSON.stringify([]))
  emit('clear-history')
}

// 折叠/展开控制
const toggleFold = () => {
  isFolded.value = !isFolded.value
}

// 组件挂载时加载历史记录
onMounted(() => {
  loadSearchHistory()
})

// 定义对外暴露的方法
defineExpose({
  loadSearchHistory
})
</script>

<style scoped>
.search-history-container {
  background-color: #f6f7f8;
  border-radius: 8px;
  margin-bottom: 16px;
  overflow: hidden;
}

.search-history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  border-bottom: 1px solid #e5e9ef;
}

.search-history-header h3 {
  margin: 0;
  font-size: 16px;
  color: #18191c;
  font-weight: 500;
}

.clear-history {
  font-size: 14px;
  color: #99a2aa;
  cursor: pointer;
}

.clear-history:hover {
  color: #00a1d6;
}

.search-history-content {
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
  gap: 10px;
}

.history-item {
  padding: 6px 12px;
  background-color: white;
  border-radius: 6px;
  font-size: 14px;
  color: #505050;
  cursor: pointer;
  border: 1px solid #e5e9ef;
  transition: all 0.2s ease;
}

.history-item:hover {
  background-color: #e3f6fd;
  color: #00a1d6;
  border-color: #00a1d6;
}

.empty-history {
  width: 100%;
  padding: 20px 0;
  text-align: center;
  color: #99a2aa;
  font-size: 14px;
}

.fold-button {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 8px 0;
  background-color: white;
  border-top: 1px solid #e5e9ef;
  color: #505050;
  font-size: 14px;
  cursor: pointer;
}

.fold-button:hover {
  color: #00a1d6;
  background-color: #f6f7f8;
}

.fold-button i {
  margin-left: 5px;
}
</style>
