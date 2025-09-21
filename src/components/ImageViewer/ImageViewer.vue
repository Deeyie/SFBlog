<template>
  <div
    class="image-viewer-container"
    :class="{ 'fullscreen-mode': isFullscreen }">
    <!-- 左侧图片显示区域 -->
    <div class="left-section">
      <!-- 主图片显示 -->
      <div class="main-image-container">
        <el-image
          :src="currentImage.url"
          alt="当前图片"
          class="main-image"
          :style="{ transform: `scale(${zoomLevel})` }"
          @wheel.prevent="handleZoom">
          <template #error>
            <img
              src="/image/error_image.webp"
              alt="无法加载"
              style="width: 100%; height: 100%" />
          </template>
        </el-image>
        <!-- 左右切换按钮 -->
        <div class="navigation-buttons">
          <el-button circle @click="prevImage" class="nav-button prev-button">
            <SvgIcon icon="icon-zuojiantou" />
          </el-button>
          <el-button circle @click="nextImage" class="nav-button next-button">
            <SvgIcon icon="icon-youjiantou" />
          </el-button>
        </div>

        <!-- 工具栏 -->
        <div class="toolbar">
          <el-button circle @click="zoomIn" class="tool-button">
            <SvgIcon icon="icon-fangda" />
          </el-button>
          <el-button circle @click="zoomOut" class="tool-button">
            <SvgIcon icon="icon-suoxiao" />
          </el-button>
          <el-button circle @click="resetZoom" class="tool-button">
            <SvgIcon icon="icon-shuaxin" />
          </el-button>
          <el-button circle @click="toggleFullscreen" class="tool-button">
            <SvgIcon v-if="!isFullscreen" icon="icon-quanping" />
            <SvgIcon v-else icon="icon-shousuo" />
          </el-button>
          <slot name="button"></slot>
        </div>
      </div>

      <!-- 底部缩略图区域 -->
      <div
        class="thumbnails-container"
        v-show="!isFullscreen || showThumbnailsInFullscreen">
        <div class="thumbnails-scroll" ref="thumbnailsContainer">
          <div
            v-for="(image, index) in visibleThumbnails"
            :key="index"
            class="thumbnail-item"
            :class="{ active: currentIndex === image.originalIndex }"
            @click="selectImage(image.originalIndex)">
            <el-image :src="image.url" alt="缩略图" class="thumbnail-image">
              <template #error>
                <img
                  src="/image/error_image.webp"
                  alt="无法加载"
                  style="width: 100%; height: 100%" />
              </template>
            </el-image>
          </div>
        </div>
        <!-- 缩略图导航按钮 -->
        <div class="thumbnail-nav">
          <el-button circle size="small" @click="scrollThumbnails('left')">
            <SvgIcon icon="icon-zuojiantou" />
          </el-button>
          <el-button circle size="small" @click="scrollThumbnails('right')">
            <SvgIcon icon="icon-youjiantou" />
          </el-button>
        </div>
      </div>
    </div>

    <!-- 右侧信息区域 (仅在非全屏模式下显示) -->
    <div class="right-section" v-if="!isFullscreen && showInfo">
      <slot name="info-panel">
        <!-- 默认信息面板内容 -->
        <div class="image-info">
          <div class="image-title">
            {{ currentImage.title || '未命名图片' }}
          </div>
          <div class="image-description">
            {{ currentImage.description || '暂无描述' }}
          </div>
          <div class="image-metadata">
            <div v-if="currentImage.publishTime">
              发布时间: {{ formattedTime(currentImage.createdTime) }}
            </div>
            <div v-if="currentImage.size">
              大小: {{ formatSize(currentImage.size) }}
            </div>
          </div>
        </div>
      </slot>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { formattedTime, formatSize } from '@/utils'
import SvgIcon from '../SvgIcon.vue'

// 定义组件属性
const props = defineProps({
  // 图片数组
  images: {
    type: Array,
    required: true,
    default: () => []
  },
  // 初始索引
  initialIndex: {
    type: Number,
    default: 0
  },
  // 是否显示信息面板
  showInfo: {
    type: Boolean,
    default: true
  },
  // 全屏模式下是否显示缩略图
  showThumbnailsInFullscreen: {
    type: Boolean,
    default: false
  }
})

// 定义事件
const emit = defineEmits(['update:current-index', 'image-change'])

// 当前显示的图片索引
const currentIndex = ref(props.initialIndex)

// 监听索引变化
watch(currentIndex, (newIndex) => {
  emit('update:current-index', newIndex)
  emit('image-change', props.images[newIndex], newIndex)
  // 确保当前选中的缩略图可见
  nextTick(() => {
    scrollToCurrentThumbnail()
  })
})

// 当前图片
const currentImage = computed(() => props.images[currentIndex.value] || {})

// 可见的缩略图数组
const visibleThumbnails = computed(() => {
  // 如果没有图片，返回空数组
  if (!props.images.length) return []

  // 每次显示的缩略图数量（可根据需要调整）
  const maxVisibleThumbnails = 9

  // 计算开始和结束索引，确保当前图片在可见区域中居中
  let startIndex = Math.max(
    0,
    currentIndex.value - Math.floor(maxVisibleThumbnails / 2)
  )
  let endIndex = Math.min(
    props.images.length - 1,
    startIndex + maxVisibleThumbnails - 1
  )

  // 如果结束索引达到了数组末尾，调整开始索引
  if (endIndex === props.images.length - 1) {
    startIndex = Math.max(0, endIndex - maxVisibleThumbnails + 1)
  }

  // 返回可见的缩略图数组，并保留原始索引
  return props.images.slice(startIndex, endIndex + 1).map((image, index) => ({
    ...image,
    originalIndex: startIndex + index
  }))
})

// 缩放级别
const zoomLevel = ref(1)
const zoomStep = 0.1
const maxZoom = 3
const minZoom = 0.5

// 全屏模式
const isFullscreen = ref(false)

// 缩略图容器引用
const thumbnailsContainer = ref(null)

// 切换到上一张图片
const prevImage = () => {
  if (props.images.length <= 1) return

  if (currentIndex.value > 0) {
    currentIndex.value--
  } else {
    currentIndex.value = props.images.length - 1
  }
  resetZoom()
}

// 切换到下一张图片
const nextImage = () => {
  if (props.images.length <= 1) return

  if (currentIndex.value < props.images.length - 1) {
    currentIndex.value++
  } else {
    currentIndex.value = 0
  }
  resetZoom()
}

// 选择特定图片
const selectImage = (index) => {
  if (index !== currentIndex.value) {
    currentIndex.value = index
    resetZoom()
  }
}

// 滚动缩略图
const scrollThumbnails = (direction) => {
  if (!thumbnailsContainer.value) return

  // 根据方向切换到上一组或下一组缩略图
  if (direction === 'left') {
    // 向左滚动，显示前一组缩略图
    const prevIndex = Math.max(
      0,
      currentIndex.value - visibleThumbnails.value.length
    )
    if (prevIndex !== currentIndex.value) {
      selectImage(prevIndex)
    }
  } else {
    // 向右滚动，显示后一组缩略图
    const nextIndex = Math.min(
      props.images.length - 1,
      currentIndex.value + visibleThumbnails.value.length
    )
    if (nextIndex !== currentIndex.value) {
      selectImage(nextIndex)
    }
  }
}

// 滚动到当前缩略图
const scrollToCurrentThumbnail = () => {
  if (!thumbnailsContainer.value) return

  const container = thumbnailsContainer.value
  const thumbnails = container.querySelectorAll('.thumbnail-item')
  if (thumbnails.length <= currentIndex.value) return

  const currentThumbnail = thumbnails[currentIndex.value]
  const containerRect = container.getBoundingClientRect()
  const thumbnailRect = currentThumbnail.getBoundingClientRect()

  // 计算滚动位置，使当前缩略图居中
  const scrollLeft =
    currentThumbnail.offsetLeft -
    containerRect.width / 2 +
    thumbnailRect.width / 2
  container.scrollLeft = Math.max(0, scrollLeft)
}

// 放大图片
const zoomIn = () => {
  if (zoomLevel.value < maxZoom) {
    zoomLevel.value = Math.min(maxZoom, zoomLevel.value + zoomStep)
  }
}

// 缩小图片
const zoomOut = () => {
  if (zoomLevel.value > minZoom) {
    zoomLevel.value = Math.max(minZoom, zoomLevel.value - zoomStep)
  }
}

// 重置缩放
const resetZoom = () => {
  zoomLevel.value = 1
}

// 处理鼠标滚轮缩放
const handleZoom = (event) => {
  if (event.deltaY < 0) {
    zoomIn()
  } else {
    zoomOut()
  }
}

// 切换全屏模式
const toggleFullscreen = () => {
  isFullscreen.value = !isFullscreen.value

  // 在切换全屏模式后，确保当前缩略图可见
  if (props.showThumbnailsInFullscreen || !isFullscreen.value) {
    nextTick(() => {
      scrollToCurrentThumbnail()
    })
  }
}

// 键盘事件处理
const handleKeyDown = (event) => {
  switch (event.key) {
    case 'ArrowLeft':
      prevImage()
      break
    case 'ArrowRight':
      nextImage()
      break
    case 'Escape':
      if (isFullscreen.value) {
        isFullscreen.value = false
      }
      break
    case '+':
    case '=':
      zoomIn()
      break
    case '-':
      zoomOut()
      break
    case '0':
      resetZoom()
      break
    case 'f':
      toggleFullscreen()
      break
  }
}

// 组件挂载时
onMounted(() => {
  // 添加键盘事件监听
  window.addEventListener('keydown', handleKeyDown)

  // 确保当前缩略图可见
  nextTick(() => {
    scrollToCurrentThumbnail()
  })
})

// 组件卸载时
onUnmounted(() => {
  // 移除键盘事件监听
  window.removeEventListener('keydown', handleKeyDown)
})
</script>

<style scoped>
.image-viewer-container {
  display: flex;
  width: 100%;
  height: 100%;
  background-color: var(--bg-main-color, #f5f7fa);
  overflow: hidden;
  position: relative;
}

/* 全屏模式 */
.fullscreen-mode {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 9999;
  background-color: #000;
  border-radius: 0;
}

/* 左侧区域样式 */
.left-section {
  flex: 5;
  display: flex;
  flex-direction: column;
  padding: 10px;
  background-color: #000;
  position: relative;
}

.fullscreen-mode .left-section {
  flex: 1;
  padding: 0;
}

.main-image-container {
  flex: 1;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  margin-bottom: 15px;
}

.fullscreen-mode .main-image-container {
  margin-bottom: 0;
}

.main-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  transition: transform 0.3s ease;
}

.navigation-buttons {
  position: absolute;
  width: 100%;
  display: flex;
  justify-content: space-between;
  padding: 0 20px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 10;
}

.nav-button {
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  opacity: 0.7;
  transition: opacity 0.3s;
}

.nav-button:hover {
  opacity: 1;
}

.toolbar {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 5px 10px;
  border-radius: 20px;
  z-index: 10;
}

.fullscreen-mode .toolbar {
  bottom: 30px;
}

.tool-button {
  background-color: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  opacity: 0.7;
  transition: opacity 0.3s;
}

.tool-button:hover {
  opacity: 1;
}

.svg-icon {
  width: 20px;
  height: 20px;
  fill: #fff;
}

.thumbnails-container {
  height: 100px;
  position: relative;
}

.fullscreen-mode .thumbnails-container {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  padding: 10px 50px;
}

.thumbnails-scroll {
  display: flex;
  overflow-x: auto;
  scroll-behavior: smooth;
  margin: 0 40px;
  padding: 5px 0;
  height: 100%;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.3) transparent;
}

.thumbnails-scroll::-webkit-scrollbar {
  height: 6px;
}

.thumbnails-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.thumbnails-scroll::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
}

.thumbnail-item {
  flex: 0 0 auto;
  width: 80px;
  height: 80px;
  margin-right: 10px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s;
  opacity: 0.7;
}

.thumbnail-item:hover {
  opacity: 0.9;
}

.thumbnail-item.active {
  border-color: var(--text-highlight-color, #409eff);
  opacity: 1;
}

.thumbnail-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 100%;
  display: flex;
  justify-content: space-between;
  padding: 0 5px;
  pointer-events: none;
}

.thumbnail-nav button {
  pointer-events: auto;
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
}

/* 右侧区域样式 */
.right-section {
  flex: 2;
  display: flex;
  flex-direction: column;
  padding: 10px;
  background-color: var(--bg-app-color, #ffffff);
  overflow-y: auto;
}

.image-info {
  margin-bottom: 20px;
}

.image-title {
  font-size: 1.5rem;
  font-weight: bold;
  margin-bottom: 10px;
  color: var(--text-main-color, #303133);
}

.image-description {
  margin-bottom: 15px;
  color: var(--text-main-color, #303133);
  line-height: 1.5;
}

.image-metadata {
  color: var(--text-secondary-color, #909399);
  font-size: 0.9rem;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .image-viewer-container {
    flex-direction: column;
  }

  .right-section {
    flex: none;
    max-height: 200px;
  }
}
</style>
