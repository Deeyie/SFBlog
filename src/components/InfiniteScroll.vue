<template>
  <div ref="observerTarget" class="infinite-scroll">
    <!-- 加载动画 -->
    <div v-if="isLoading" class="loading">加载中...</div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

// 定义 props，接收父组件传递的加载更多的回调函数
const props = defineProps<{
  root?: HTMLElement | null
  onLoadMore: () => Promise<void>
}>()

// 定义响应式变量，用于控制加载动画的显示
const isLoading = ref(true)
// 定义 ref 用于获取观察目标元素
const observerTarget = ref<HTMLElement | null>(null)
// 定义 IntersectionObserver 实例
let observer: IntersectionObserver | null = null

onMounted(() => {
  if (observerTarget.value) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            isLoading.value = true
            props.onLoadMore().finally(() => {
              // 加载完成后，隐藏加载动画
              isLoading.value = false
            })
          }
        }
      },
      {
        root: props.root == null ? null : props.root,
        threshold: 0
      }
    )
    // 开始观察目标元素
    observer.observe(observerTarget.value)
  }
})

onUnmounted(() => {
  // 组件卸载时，停止观察并销毁 IntersectionObserver 实例
  if (observer) {
    observer.disconnect()
    observer = null
  }
})
</script>

<style scoped>
.infinite-scroll {
  text-align: center;
  padding: 20px 0;
}

.loading {
  color: #999;
}
</style>
