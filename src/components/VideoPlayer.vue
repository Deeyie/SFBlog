<template>
  <div class="video-player-container" ref="playerContainer">
    <div class="video-wrapper" :class="{ 'web-fullscreen': isWebFullscreen }">
      <!-- 视频元素 -->
      <video
        ref="videoRef"
        class="video-element"
        @click="debounceTogglePlay"
        @dblclick="toggleFullscreen"
        @timeupdate="onTimeUpdate"
        @loadedmetadata="onLoadedMetadata"
        @ended="onEnded"
        @mousemove="handleMouseMove"
        :style="{ cursor: cursorVisible ? 'auto' : 'none' }">
        <source :src="videoSrc" :type="videoType" />
        您的浏览器不支持 HTML5 视频播放
      </video>
      <!-- 播放按钮 -->
      <span
        class="video-controls-btn"
        v-if="!isPlaying"
        @click="debounceTogglePlay">
        <div class="play-btn">
          <i class="play-btn-icon"></i>
        </div>
      </span>
      <!-- 视频控制层 -->
      <div
        class="video-controls"
        v-show="controlsVisible || isHovering"
        @mouseenter="isHovering = true"
        @mouseleave="isHovering = false">
        <!-- 进度条 -->
        <div
          class="progress-bar"
          @click="seek"
          ref="progressBar"
          @mousedown="startDrag">
          <div class="progress-background"></div>
          <div
            class="progress-loaded"
            :style="{ width: loadedPercent + '%' }"></div>
          <div
            class="progress-current"
            :style="{ width: currentPercent + '%' }"></div>
          <div
            class="progress-handle"
            :style="{ left: currentPercent + '%' }"></div>
        </div>

        <!-- 底部控制栏 -->
        <div class="controls-bar">
          <!-- 左侧控制按钮组 -->
          <div class="left-controls">
            <!-- 播放/暂停按钮 -->
            <button class="control-button play-button" @click="togglePlay">
              <i :class="isPlaying ? 'pause-icon' : 'play-icon'"></i>
              <span>{{ isPlaying ? '暂停' : '播放' }}</span>
            </button>

            <!-- 时间显示 -->
            <div class="time-display">
              <span>{{ formatTime(currentTime) }}</span>
              <span> / </span>
              <span>{{ formatTime(duration) }}</span>
            </div>
          </div>

          <!-- 右侧控制按钮组 -->
          <div class="right-controls">
            <!-- 播放速度控制 -->
            <div class="playback-rate-control">
              <button
                class="control-button rate-button"
                @click="toggleRateMenu">
                <span>{{ playbackRate }}x</span>
              </button>
              <div class="rate-menu" v-show="rateMenuVisible">
                <div
                  v-for="rate in playbackRates"
                  :key="rate"
                  class="rate-item"
                  :class="{ active: playbackRate === rate }"
                  @click="setPlaybackRate(rate)">
                  {{ rate }}x
                </div>
              </div>
            </div>

            <!-- 音量控制 -->
            <div class="volume-control">
              <button class="control-button volume-button" @click="toggleMute">
                <i :class="volumeIcon"></i>
              </button>
              <div class="volume-slider-container">
                <input
                  type="range"
                  class="volume-slider"
                  min="0"
                  max="1"
                  step="0.01"
                  v-model="volume"
                  @input="setVolume" />
              </div>
            </div>

            <!-- 网页全屏按钮 -->
            <button
              class="control-button web-fullscreen-button"
              @click="toggleWebFullscreen">
              <i
                :class="
                  isWebFullscreen
                    ? 'web-fullscreen-exit-icon'
                    : 'web-fullscreen-icon'
                "></i>
            </button>

            <!-- 全屏按钮 -->
            <button
              class="control-button fullscreen-button"
              @click="toggleFullscreen">
              <i
                :class="
                  isFullscreen ? 'fullscreen-exit-icon' : 'fullscreen-icon'
                "></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { debounce } from '@/utils'

// 定义组件属性
const props = defineProps({
  videoSrc: {
    type: String,
    required: true
  },
  videoType: {
    type: String,
    default: 'video/mp4'
  },
  autoplay: {
    type: Boolean,
    default: false
  },
  poster: {
    type: String,
    default: ''
  },
  loop: {
    type: Boolean,
    default: false
  }
})

// 视频元素引用
const videoRef = ref(null)
const playerContainer = ref(null)
const progressBar = ref(null)

// 视频状态
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const volume = ref(1)
const isMuted = ref(false)
const playbackRate = ref(1)
const loadedPercent = ref(0)
const isFullscreen = ref(false)
const isWebFullscreen = ref(false)
const controlsVisible = ref(true)
const isHovering = ref(false)
const rateMenuVisible = ref(false)

const isDoubleClick = ref(false)
const cursorVisible = ref(true)

// 播放速度选项
const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 2]

// 计算属性
const currentPercent = computed(() => {
  return duration.value ? (currentTime.value / duration.value) * 100 : 0
})

const volumeIcon = computed(() => {
  if (isMuted.value || volume.value === 0) {
    console.log(volume.value)

    return 'volume-mute-icon'
  } else if (volume.value < 0.5) {
    return 'volume-low-icon'
  } else if (volume.value >= 0.5) {
    return 'volume-high-icon'
  }
})

// 控制播放/暂停
const togglePlay = () => {
  if (isDoubleClick.value) {
    isDoubleClick.value = false
    return
  }
  const video = videoRef.value
  if (!video) return

  if (video.paused) {
    video.play()
    isPlaying.value = true
  } else {
    video.pause()
    isPlaying.value = false
  }
}
const debounceTogglePlay = debounce(togglePlay, 200)

// 时间更新事件处理
const onTimeUpdate = () => {
  const video = videoRef.value
  if (!video) return

  currentTime.value = video.currentTime

  // 更新已加载进度
  if (video.buffered.length > 0) {
    loadedPercent.value =
      (video.buffered.end(video.buffered.length - 1) / video.duration) * 100
  }
}

// 元数据加载完成事件处理
const onLoadedMetadata = () => {
  const video = videoRef.value
  if (!video) return

  duration.value = video.duration

  // 设置初始音量
  video.volume = volume.value

  // 如果设置了自动播放，则开始播放
  if (props.autoplay) {
    togglePlay()
  }
}

// 视频播放结束事件处理
const onEnded = () => {
  isPlaying.value = false

  // 如果设置了循环播放，则重新开始播放
  if (props.loop) {
    videoRef.value.play()
    isPlaying.value = true
  }
}

// 格式化时间显示
const formatTime = (seconds) => {
  if (isNaN(seconds) || seconds === Infinity) return '00:00'

  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = Math.floor(seconds % 60)

  const formattedMinutes = String(minutes).padStart(2, '0')
  const formattedSeconds = String(remainingSeconds).padStart(2, '0')

  return `${formattedMinutes}:${formattedSeconds}`
}

// 点击进度条跳转
const seek = (event) => {
  const video = videoRef.value
  const progress = progressBar.value
  if (!video || !progress) return

  const rect = progress.getBoundingClientRect()
  const percent = (event.clientX - rect.left) / rect.width
  video.currentTime = percent * video.duration
}

// 拖动进度条相关变量和函数
let isDragging = false

const startDrag = (event) => {
  // 如果点击的是进度条手柄，直接开始拖动
  // 如果点击的是进度条其他部分，先执行seek操作，再开始拖动
  if (event.target !== event.currentTarget) {
    // 如果点击的是进度条手柄或已加载进度条，直接开始拖动
    isDragging = true
  } else {
    // 如果点击的是进度条背景，先执行seek操作
    seek(event)
    // 然后开始拖动
    isDragging = true
  }

  document.addEventListener('mousemove', onDrag)
  document.addEventListener('mouseup', stopDrag)

  // 防止事件冒泡和默认行为
  event.preventDefault()
  event.stopPropagation()
}

const onDrag = (event) => {
  if (!isDragging) return

  const video = videoRef.value
  const progress = progressBar.value
  if (!video || !progress) return

  const rect = progress.getBoundingClientRect()
  let percent = (event.clientX - rect.left) / rect.width

  // 限制百分比在0-1之间
  percent = Math.max(0, Math.min(1, percent))

  // 更新进度条位置
  currentTime.value = percent * video.duration
  video.currentTime = currentTime.value

  // 防止事件冒泡和默认行为
  event.preventDefault()
  event.stopPropagation()
}

const stopDrag = (event) => {
  if (isDragging) {
    isDragging = false
    document.removeEventListener('mousemove', onDrag)
    document.removeEventListener('mouseup', stopDrag)

    // 防止事件冒泡和默认行为
    if (event) {
      event.preventDefault()
      event.stopPropagation()
    }

    // 重置控制栏定时器
    resetControlsTimer()
  }
}

// 音量控制
const setVolume = () => {
  const video = videoRef.value
  if (!video) return

  video.volume = volume.value
  video.muted = volume.value === 0
  isMuted.value = video.muted
}

const toggleMute = () => {
  const video = videoRef.value
  if (!video) return

  video.muted = !video.muted
  isMuted.value = video.muted

  if (video.muted) {
    volume.value = 0
  } else if (volume.value === 0) {
    volume.value = 0.5
    video.volume = 0.5
  }
}

// 播放速度控制
const setPlaybackRate = (rate) => {
  const video = videoRef.value
  if (!video) return

  video.playbackRate = rate
  playbackRate.value = rate
  rateMenuVisible.value = false
}

const toggleRateMenu = () => {
  rateMenuVisible.value = !rateMenuVisible.value
}

// 网页全屏控制
const toggleWebFullscreen = () => {
  if (isFullscreen.value) {
    document.exitFullscreen()
  }
  isWebFullscreen.value = !isWebFullscreen.value
}

// 全屏控制
const toggleFullscreen = () => {
  isDoubleClick.value = true
  const container = playerContainer.value
  if (!container) return

  if (isWebFullscreen.value) isWebFullscreen.value = false
  if (!document.fullscreenElement) {
    // 进入全屏前先暂停一下视频，然后再播放，解决一些浏览器的全屏问题
    // const wasPlaying = !videoRef.value.paused
    // if (wasPlaying) {
    //     videoRef.value.pause()
    // }
    // 进入全屏
    if (container.requestFullscreen) container.requestFullscreen()
    else if (container.webkitRequestFullscreen)
      container.webkitRequestFullscreen() // Safari
    else if (container.msRequestFullscreen) container.msRequestFullscreen() // IE/Edge

    // container
    //   .requestFullscreen()
    //   .then(() => {
    //     // 全屏成功后，如果之前是播放状态，则继续播放
    //     if (wasPlaying) {
    //       setTimeout(() => {
    //         // videoRef.value.play()
    //       }, 100)
    //     }
    //   })
    //   .catch((err) => {
    //     console.error(`全屏请求失败: ${err.message}`)
    //   })
  } else {
    // 退出全屏
    // if (document.exitFullscreen) document.exitFullscreen()
    if (document.webkitExitFullscreen) document.webkitExitFullscreen()
    else if (document.msExitFullscreen) document.msExitFullscreen()
    document.exitFullscreen()
  }
}

// 监听全屏状态变化
const handleFullscreenChange = () => {
  isFullscreen.value = !!document.fullscreenElement

  // 全屏状态变化时，重新设置视频样式
  if (isFullscreen.value) {
    // 确保视频在全屏模式下正确显示
    setTimeout(() => {
      if (videoRef.value && videoRef.value.paused && isPlaying.value) {
        videoRef.value.play()
      }
    }, 100)
  }
}

// 自动隐藏控制栏的定时器
let controlsTimer = null

const resetControlsTimer = () => {
  if (controlsTimer) {
    clearTimeout(controlsTimer)
  }
  cursorVisible.value = true
  controlsVisible.value = true

  controlsTimer = setTimeout(() => {
    cursorVisible.value = false
    if (!isHovering.value) {
      controlsVisible.value = false
    }
  }, 3000)
}

// 监听鼠标移动，显示控制栏
const handleMouseMove = () => {
  resetControlsTimer()
}

// 监听点击事件，关闭播放速度菜单
const handleDocumentClick = (event) => {
  const rateControl = document.querySelector('.playback-rate-control')
  if (rateControl && !rateControl.contains(event.target)) {
    rateMenuVisible.value = false
  }
}

// 组件挂载时的处理
onMounted(() => {
  // 监听全屏变化事件
  document.addEventListener('fullscreenchange', handleFullscreenChange)

  // 监听鼠标移动事件
  playerContainer.value.addEventListener('mousemove', handleMouseMove)

  // 监听点击事件
  document.addEventListener('click', handleDocumentClick)

  // 初始化控制栏定时器
  resetControlsTimer()
})

// 组件卸载时的处理
onUnmounted(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  document.removeEventListener('click', handleDocumentClick)

  if (controlsTimer) {
    clearTimeout(controlsTimer)
  }

  // 清除拖动事件监听
  document.removeEventListener('mousemove', onDrag)
  document.removeEventListener('mouseup', stopDrag)
})

// 监听视频源变化，重置播放器状态
watch(
  () => props.videoSrc,
  () => {
    currentTime.value = 0
    isPlaying.value = false
    loadedPercent.value = 0

    // 如果设置了自动播放，则开始播放
    if (props.autoplay) {
      // 延迟一下，确保视频已加载
      setTimeout(() => {
        togglePlay()
      }, 100)
    }
  }
)

// 对外暴露的方法
defineExpose({
  play: () => {
    const video = videoRef.value
    if (video) {
      video.play()
      isPlaying.value = true
    }
  },
  pause: () => {
    const video = videoRef.value
    if (video) {
      video.pause()
      isPlaying.value = false
    }
  },
  seek: (time) => {
    const video = videoRef.value
    if (video) {
      video.currentTime = time
    }
  },
  setVolume: (vol) => {
    volume.value = vol
    setVolume()
  },
  setPlaybackRate: setPlaybackRate,
  toggleFullscreen,
  toggleWebFullscreen
})
</script>

<style scoped>
.video-player-container {
  width: 100%;
  position: relative;
  background-color: #000;
  overflow: hidden;
  border-radius: 4px;
  margin: 0 !important;
}

.video-player-container:fullscreen {
  border-radius: 0;
  width: 100vw !important;
  height: 100vh !important;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #000;
  overflow: visible;
  z-index: 9999;
}

:fullscreen {
  background-color: #000;
  width: 100% !important;
  height: 100% !important;
}

.video-wrapper {
  position: relative;
  width: 100%;
  height: 0;
  padding-bottom: 56.25%; /* 16:9 宽高比 */
  background-color: #000;
  overflow: hidden;
}

:fullscreen .video-wrapper {
  width: 100% !important;
  height: 100% !important;
  position: static;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.web-fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: #000;
  z-index: 9998;
  padding-bottom: 0 !important;
}

.web-fullscreen .video-element {
  max-width: 100%;
  max-height: 100vh;
  width: 100%;
  height: 100%;
  margin: 0 auto;
  position: relative;
  z-index: 1;
}

.video-element {
  width: 100%;
  height: auto;
  display: block;
  object-fit: contain;
  background-color: #000;
  z-index: 1;
}

.video-controls-btn {
  position: absolute;
  top: -30px;
  left: calc(50% - 30px);
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.play-btn {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}

.play-btn-icon {
  width: 0;
  height: 0;
  border-style: solid;
  border-width: 15px 0 15px 25px;
  border-color: transparent transparent transparent #fff;
  margin-left: 5px;
}

/* 全屏模式下的视频样式 */
:fullscreen .video-element {
  max-width: 100%;
  max-height: 100vh;
  width: 100vw;
  height: auto;
  margin: 0 auto;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 9999;
  object-fit: contain;
}

.video-controls {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.7), transparent);
  padding-top: 40px;
  transition: opacity 0.3s ease;
}

:fullscreen .video-controls {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  z-index: 10000;
}

.web-fullscreen .video-controls {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  z-index: 10000;
}

.progress-bar {
  width: 100%;
  height: 4px;
  background-color: rgba(255, 255, 255, 0.2);
  position: relative;
  cursor: pointer;
  margin-bottom: 10px;
  transition: height 0.2s ease;
}

.progress-bar:hover {
  height: 8px;
}

.progress-bar:hover .progress-handle {
  transform: translate(-50%, -50%) scale(1);
  opacity: 1;
}

.progress-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.2);
}

.progress-loaded {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.4);
}

.progress-current {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background-color: #00a1d6;
}

.progress-handle {
  position: absolute;
  top: 50%;
  width: 12px;
  height: 12px;
  background-color: #00a1d6;
  border-radius: 50%;
  transform: translate(-50%, -50%) scale(0);
  transition: transform 0.1s ease, opacity 0.1s ease;
  opacity: 0;
  box-shadow: 0 0 5px rgba(0, 0, 0, 0.5);
  z-index: 2;
}

/* 拖动时始终显示手柄 */
.progress-bar:active .progress-handle {
  transform: translate(-50%, -50%) scale(1.2);
  opacity: 1;
}

.controls-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 10px 10px;
  color: #fff;
}

.left-controls,
.right-controls {
  display: flex;
  align-items: center;
}

.control-button {
  background: none;
  border: none;
  color: #fff;
  cursor: pointer;
  padding: 5px;
  display: flex;
  align-items: center;
  font-size: 14px;
}

.control-button:hover {
  opacity: 0.8;
}

.play-button {
  margin-right: 10px;
}

.time-display {
  font-size: 14px;
  margin-right: 15px;
}

.volume-control {
  display: flex;
  align-items: center;
  margin-right: 15px;
}

.volume-slider-container {
  display: flex;
  align-items: center;
  width: 60px;
  margin-left: 5px;
}

.volume-slider {
  width: 100%;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background-color: rgba(255, 255, 255, 0.2);
  outline: none;
  border-radius: 2px;
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  background-color: #fff;
  border-radius: 50%;
  cursor: pointer;
}

.playback-rate-control {
  position: relative;
  margin-right: 15px;
}

.rate-menu {
  position: absolute;
  bottom: 100%;
  right: 0;
  background-color: rgba(0, 0, 0, 0.8);
  border-radius: 4px;
  padding: 5px 0;
  margin-bottom: 5px;
  z-index: 10;
}

.rate-item {
  padding: 5px 15px;
  cursor: pointer;
  white-space: nowrap;
  font-size: 14px;
}

.rate-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.rate-item.active {
  color: #00a1d6;
}

/* 图标样式 */
.play-icon,
.pause-icon,
.volume-high-icon,
.volume-low-icon,
.volume-mute-icon,
.fullscreen-icon,
.fullscreen-exit-icon,
.web-fullscreen-icon,
.web-fullscreen-exit-icon {
  display: inline-block;
  width: 24px;
  height: 24px;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
}

.play-icon {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M8 5v14l11-7z'/%3E%3C/svg%3E");
}

.pause-icon {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M6 19h4V5H6v14zm8-14v14h4V5h-4z'/%3E%3C/svg%3E");
}

.volume-high-icon {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z'/%3E%3C/svg%3E");
}

.volume-low-icon {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M7 9v6h4l5 5V4l-5 5H7z M16 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02 0-1.77-1.02-3.29-2.5-4.03z'/%3E%3C/svg%3E");
}

.volume-mute-icon {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z'/%3E%3C/svg%3E");
}

.fullscreen-icon {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z'/%3E%3C/svg%3E");
}

.fullscreen-exit-icon {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z'/%3E%3C/svg%3E");
}

.web-fullscreen-icon {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-7-2h2V7h-4v2h2z'/%3E%3C/svg%3E");
}

.web-fullscreen-exit-icon {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 10h4V6h2v4h4v2h-4v4h-2v-4H7z'/%3E%3C/svg%3E");
}

/* 响应式调整 */
@media (max-width: 768px) {
  .time-display,
  .volume-slider-container {
    display: none;
  }

  .control-button {
    padding: 3px;
  }
}
</style>
