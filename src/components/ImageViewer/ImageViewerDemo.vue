<template>
  <div class="demo-container">
    <h2 class="demo-title">图片浏览器演示</h2>

    <div class="viewer-container">
      <ImageViewer
        :images="demoImages"
        :initial-index="currentIndex"
        :show-info="true"
        :show-thumbnails-in-fullscreen="true"
        @update:current-index="currentIndex = $event"
        @image-change="handleImageChange">
        <template #info-panel>
          <div class="custom-info-panel">
            <h3>{{ currentImage.title }}</h3>
            <p class="description">{{ currentImage.description }}</p>
            <div class="metadata">
              <div class="metadata-item">
                <el-icon><Calendar /></el-icon>
                <span>{{ formatDate(currentImage.publishTime) }}</span>
              </div>
              <div class="metadata-item">
                <el-icon><View /></el-icon>
                <span>{{ currentImage.views }} 次查看</span>
              </div>
            </div>
          </div>
        </template>
      </ImageViewer>
    </div>

    <div class="demo-controls">
      <h3>控制面板</h3>
      <div class="control-row">
        <span
          >当前图片索引: {{ currentIndex + 1 }}/{{ demoImages.length }}</span
        >
        <div class="buttons">
          <el-button @click="currentIndex = Math.max(0, currentIndex - 1)"
            >上一张</el-button
          >
          <el-button
            @click="
              currentIndex = Math.min(demoImages.length - 1, currentIndex + 1)
            "
            >下一张</el-button
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Calendar, View } from '@element-plus/icons-vue'
import ImageViewer from './ImageViewer.vue'

// 当前图片索引
const currentIndex = ref(0)

// 示例图片数据
const demoImages = ref([
  {
    id: 1,
    url: 'https://picsum.photos/id/1018/1000/600',
    thumbnail: 'https://picsum.photos/id/1018/200/200',
    title: '山间湖泊',
    description: '宁静的山间湖泊，倒映着蓝天白云，远处是连绵的雪山。',
    publishTime: new Date('2023-05-15T14:30:00'),
    views: 1250,
    size: 1024 * 1024 * 2.5 // 2.5MB
  },
  {
    id: 2,
    url: 'https://picsum.photos/id/1015/1000/600',
    thumbnail: 'https://picsum.photos/id/1015/200/200',
    title: '河流与山脉',
    description: '蜿蜒的河流穿过山谷，两岸是茂密的森林和陡峭的山脉。',
    publishTime: new Date('2023-05-16T09:45:00'),
    views: 890,
    size: 1024 * 1024 * 1.8 // 1.8MB
  },
  {
    id: 3,
    url: 'https://picsum.photos/id/1019/1000/600',
    thumbnail: 'https://picsum.photos/id/1019/200/200',
    title: '海岸日落',
    description: '金色的夕阳洒在海面上，远处的岩石剪影与天空形成鲜明对比。',
    publishTime: new Date('2023-05-17T18:20:00'),
    views: 1560,
    size: 1024 * 1024 * 3.2 // 3.2MB
  },
  {
    id: 4,
    url: 'https://picsum.photos/id/1039/1000/600',
    thumbnail: 'https://picsum.photos/id/1039/200/200',
    title: '山顶云海',
    description: '站在山顶俯瞰，云海如波涛汹涌，阳光透过云层洒下金色光芒。',
    publishTime: new Date('2023-05-18T07:15:00'),
    views: 2100,
    size: 1024 * 1024 * 2.1 // 2.1MB
  },
  {
    id: 5,
    url: 'https://picsum.photos/id/1043/1000/600',
    thumbnail: 'https://picsum.photos/id/1043/200/200',
    title: '森林小径',
    description: '穿过茂密森林的小径，阳光透过树叶洒下斑驳的光影。',
    publishTime: new Date('2023-05-19T11:30:00'),
    views: 980,
    size: 1024 * 1024 * 1.5 // 1.5MB
  }
])

// 当前图片
const currentImage = computed(() => demoImages.value[currentIndex.value] || {})

// 格式化日期
const formatDate = (date) => {
  if (!date) return ''

  const dateObj = date instanceof Date ? date : new Date(date)
  const year = dateObj.getFullYear()
  const month = String(dateObj.getMonth() + 1).padStart(2, '0')
  const day = String(dateObj.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// 处理图片变化事件
const handleImageChange = (image, index) => {
  console.log('图片已切换:', image.title, '索引:', index)
}
</script>

<style scoped>
.demo-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.demo-title {
  margin-bottom: 20px;
  color: var(--text-main-color, #303133);
  text-align: center;
}

.viewer-container {
  height: 600px;
  border: 1px solid var(--border-color, #dcdfe6);
  border-radius: var(--border-radius, 8px);
  overflow: hidden;
  margin-bottom: 20px;
}

.demo-controls {
  background-color: var(--bg-app-color, #ffffff);
  padding: 15px;
  border-radius: var(--border-radius, 8px);
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.control-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.buttons {
  display: flex;
  gap: 10px;
}

.custom-info-panel {
  padding: 15px;
}

.custom-info-panel h3 {
  margin-top: 0;
  margin-bottom: 10px;
  color: var(--text-main-color, #303133);
}

.description {
  margin-bottom: 15px;
  color: var(--text-main-color, #303133);
  line-height: 1.5;
}

.metadata {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.metadata-item {
  display: flex;
  align-items: center;
  gap: 5px;
  color: var(--text-secondary-color, #909399);
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .viewer-container {
    height: 500px;
  }

  .control-row {
    flex-direction: column;
    gap: 10px;
  }
}
</style>
