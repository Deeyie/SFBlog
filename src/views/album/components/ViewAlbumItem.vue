<template>
  <div class="view-album-container">
    <ImageViewer
      :images="albumConfig.photos"
      :initial-index="currentIndex"
      :show-info="true"
      @update:current-index="currentIndex = $event">
      <template #button>
        <el-button
          circle
          @click="liked('album_photos', currentImage?.id)"
          class="tool-button">
          <SvgIcon
            icon="icon-xihuan-mianxing"
            :style="{
              fill: likedPhotosIdList.includes(currentImage?.id)
                ? '#e6494e'
                : ''
            }" />
        </el-button>
        <el-button
          circle
          @click="showImageInfo = !showImageInfo"
          class="tool-button">
          <SvgIcon icon="icon-a-shapeinfopressedfalse" />
        </el-button>
      </template>
      <template #info-panel>
        <el-scrollbar :height="showInput ? 600 : 700">
          <div v-show="!showImageInfo" class="info-section">
            <div class="album-info">
              <div class="user-info">
                <div class="avatar-container">
                  <el-image
                    :src="albumConfig.album?.cover"
                    alt="封面"
                    class="avatar">
                    <template #error>
                      <img
                        src="/image/noneimg.png"
                        alt="无法加载"
                        style="width: 100%; height: 100%" />
                    </template>
                  </el-image>
                </div>
                <div class="user-details">
                  <div class="username">{{ albumConfig.album?.name }}</div>
                  <div class="publish-time">
                    {{ formattedTime(albumConfig.album?.createdTime) }}
                  </div>
                </div>
              </div>

              <div class="album-description">
                {{
                  albumConfig.album?.description
                    ? albumConfig.album?.description
                    : '这是一本没有故事的相册！'
                }}
              </div>

              <!-- 互动按钮 -->
              <div class="interaction-buttons">
                <el-link @click="liked('albums')" underline="never">
                  <SvgIcon
                    icon="icon-dianzan"
                    :style="{
                      width: '20px',
                      height: '20px',
                      fill: likedAlbumIdList.includes(albumConfig.album?.id)
                        ? '#00aeec'
                        : ''
                    }" />
                  <span>点赞{{ formatNumber(albumConfig.album?.likes) }}</span>
                </el-link>
                <el-link
                  :icon="useSvgIcon('icon-pinglun2')"
                  underline="never"
                  @click="showInput = !showInput">
                  <span>去评论</span>
                </el-link>
                <el-link
                  :icon="useSvgIcon('icon-fenxiang2')"
                  underline="never"
                  @click="clickShare">
                  <span>分享</span>
                </el-link>
                <el-dropdown @command="handleCommand">
                  <el-icon size="20"><MoreFilled /></el-icon>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item
                        command="download"
                        :icon="useSvgIcon('icon-xiazai')"
                        >下载</el-dropdown-item
                      >
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>

            <!-- 评论区 -->
            <div class="comments-section">
              <CommentTree
                :theme-id="2"
                :content-id="albumConfig.album?.id"
                ref="commentTreeRef" />
            </div>
          </div>
          <div v-show="showImageInfo" class="image-info">
            <div class="image-title">
              {{ currentImage?.name || `图片${currentIndex + 1}` }}
            </div>
            <div class="image-metadata">
              <div style="margin-bottom: 10px">
                <span v-if="currentImage?.likes">
                  共有{{
                    formatNumber(currentImage?.likes)
                  }}位友友觉得这张图片很赞
                </span>
                <span v-else>还没有人喜欢这张图片</span>
                <SvgIcon
                  icon="icon-xihuan-mianxing"
                  :style="{
                    fill: likedPhotosIdList.includes(currentImage?.id)
                      ? '#e6494e'
                      : ''
                  }" />
              </div>
              <div v-if="currentImage?.createdTime">
                发布时间: {{ formattedTime(currentImage?.createdTime) }}
              </div>
            </div>
            <div class="album-description">
              {{ currentImage?.description || '只需欣赏这张图片就好咯！' }}
            </div>
          </div>
        </el-scrollbar>
        <!-- 评论输入框 -->
        <Transition
          enter-from-class="fade-in-down-enter-from"
          enter-to-class="fade-in-down-enter-to"
          enter-active-class="fade-in-down-enter-active"
          leave-from-class="fade-out-up-leave-from"
          leave-to-class="fade-out-up-leave-to"
          leave-active-class="fade-out-up-leave-active"
          mode="out-in">
          <CommentInput
            v-if="showInput && !showImageInfo"
            @publish-content="handleReply" />
        </Transition>
      </template>
    </ImageViewer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, PropType } from 'vue'
import { Album, Photo } from '@/types'
import { formatNumber, formattedTime, useCompRef } from '@/utils'
import CommentTree from '@/components/comments/CommentTree.vue'
import CommentInput from '@/components/comments/CommentInput.vue'
import commentsService, { CommentRequest, Theme } from '@/api/comments'
import SvgIcon from '@/components/SvgIcon.vue'
import { useSvgIcon } from '@/hooks/icon'
import ImageViewer from '@/components/ImageViewer/ImageViewer.vue'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'
import { MoreFilled } from '@element-plus/icons-vue'
import likesService, { LikedObject, Theme as LikesTheme } from '@/api/likes'
import eventBus from '@/utils/eventBus'

const props = defineProps({
  albumConfig: {
    type: Object as PropType<AlbumConfig>,
    required: true
  }
})

const auth = useAuthStore()
const likedAlbumIdList = ref<number[]>([])
const likedPhotosIdList = ref<number[]>([])
const showImageInfo = ref(false)
const showInput = ref(false)
const commentTreeRef = useCompRef(CommentTree)
// 当前显示的图片索引
const currentIndex = ref(0)
// 当前图片
const currentImage = computed(
  () => props.albumConfig.photos[currentIndex.value]
)

const clickShare = () => {
  navigator.clipboard.writeText(window.location.href).then(() => {
    ElMessage.success('复制成功')
  })
}

const handleCommand = async (command: string) => {
  if (command === 'download') {
    const url = currentImage.value.url
    if (!url) {
      ElMessage.error('图片 URL 无效')
      return
    }

    try {
      // 发起请求获取图片的 Blob 数据
      const response = await fetch(url, { mode: 'cors' })
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const blob = await response.blob()

      // 创建下载链接
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      // 使用图片原始名称或生成一个唯一名称
      const fileName = currentImage.value.name
        ? `${currentImage.value.name}.jpg`
        : `image_${Date.now()}.jpg`
      a.download = fileName
      a.click()

      // 释放 URL 对象
      URL.revokeObjectURL(a.href)
    } catch (error) {
      console.error('下载失败:', error)
      ElMessage.error('下载失败，请稍后重试')
    }
  }
}

// 点赞图片
const liked = async (theme: LikesTheme, photoId: number = null) => {
  if (theme === 'albums') {
    const params: LikedObject = {
      theme,
      userId: auth.user?.id,
      contentId: props.albumConfig.album.id
    }
    // 发送点赞请求到服务端
    try {
      const res = await likesService.clickLikes(params)
      if (res.code !== 200) {
        ElMessage.error('遇到错误，请稍后再试')
        return
      }
      if (likedAlbumIdList.value.includes(props.albumConfig.album.id)) {
        likedAlbumIdList.value = likedAlbumIdList.value.filter(
          (id) => id !== props.albumConfig.album.id
        )
        props.albumConfig.album.likes--
      } else {
        likedAlbumIdList.value.push(props.albumConfig.album.id)
        props.albumConfig.album.likes++
        ElMessage({
          offset: 400,
          message: '谢谢你的点赞',
          type: 'success',
          grouping: true
        })
      }
    } catch (e) {}
  } else if (theme === 'album_photos' && photoId !== null) {
    const params: LikedObject = {
      theme,
      userId: auth.user?.id,
      contentId: photoId
    }
    // 发送点赞请求到服务端
    try {
      const res = await likesService.clickLikes(params)
      if (res.code !== 200) {
        ElMessage.error('遇到错误，请稍后再试')
        return
      }
      if (likedPhotosIdList.value.includes(photoId)) {
        likedPhotosIdList.value = likedPhotosIdList.value.filter(
          (id) => id !== photoId
        )
        props.albumConfig.photos.forEach((photo) => {
          if (photo.id === photoId) {
            photo.likes--
          }
        })
      } else {
        likedPhotosIdList.value.push(photoId)
        props.albumConfig.photos.forEach((photo) => {
          if (photo.id === photoId) {
            photo.likes++
          }
        })
        ElMessage({
          offset: 400,
          message: '谢谢你的喜欢',
          type: 'success',
          grouping: true
        })
      }
    } catch (e) {}
  }
}

const handleReply = async (val: string) => {
  const params: CommentRequest = {
    theme: Theme.album,
    content: val,
    userId: auth.user?.id,
    contentId: props.albumConfig.album.id
  }
  const res = await commentsService.add(params)
  if (res.code !== 200) {
    ElMessage.error('评论失败')
    return
  }

  const commentRes = await commentsService.getDetail(res.data)
  if (commentRes.data) {
    commentTreeRef.value.updateCommentList(commentRes.data)
  }
  eventBus.emit('publishCompleted')
}

const getLikedIdList = async (theme: LikesTheme): Promise<number[]> => {
  const res = await likesService.getList({
    theme,
    userId: auth.user?.id
  })
  if (res.code === 200) {
    return res.data
  } else {
    ElMessage.error('获取点赞信息失败')
    return null
  }
}
onMounted(async () => {
  likedAlbumIdList.value = await getLikedIdList('albums')
  likedPhotosIdList.value = await getLikedIdList('album_photos')
})
</script>

<script lang="ts">
export interface AlbumConfig {
  album: Album
  photos: Photo[]
}
</script>

<style scoped lang="scss">
.view-album-container {
  display: flex;
  width: 100%;
  height: 85vh;
  min-height: 775px;
  background-color: var(--bg-main-color);
  overflow: hidden;
}

.tool-button {
  background-color: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  opacity: 0.7;
  transition: opacity 0.3s;
}

.svg-icon {
  width: 20px;
  height: 20px;
  fill: currentColor;
}

/* 右侧区域样式 */
.info-section {
  flex: 3;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-main-color);
}

.album-info {
  user-select: none;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-color);
}

.user-info {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.avatar-container {
  width: 40px;
  height: 40px;
  margin-right: 10px;
}

.avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.username {
  font-weight: bold;
  color: var(--text-main-color);
}

.publish-time {
  font-size: 12px;
  color: var(--text-secondary-color);
}

.album-description {
  display: inline-block;
  margin-bottom: 15px;
  color: var(--text-main-color);
}

.interaction-buttons {
  display: flex;
  justify-content: space-around;
  a {
    font-size: 14px;
  }
  .svg-icon {
    width: 30px;
    height: 30px;
  }
}

/* 评论区样式 */
.comments-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding-top: 20px;
  overflow: hidden;
}

.comments-list {
  flex: 1;
  overflow-y: auto;
  margin-bottom: 15px;
}

.comment-item {
  display: flex;
  margin-bottom: 15px;
}

.comment-avatar {
  width: 36px;
  height: 36px;
  margin-right: 10px;
  flex-shrink: 0;
}

.comment-avatar img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.comment-content {
  flex: 1;
}

.comment-user {
  font-weight: bold;
  margin-bottom: 5px;
  color: var(--text-main-color);
}

.comment-text {
  margin-bottom: 5px;
  color: var(--text-main-color);
}

.comment-time {
  font-size: 12px;
  color: var(--text-secondary-color);
  margin-bottom: 5px;
}

.comment-actions {
  display: flex;
  gap: 10px;
}

.comment-input {
  margin-top: auto;
}

.comment-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
}

.emoji-picker {
  position: relative;
}

.emoji-container {
  position: absolute;
  bottom: 40px;
  left: 0;
  width: 300px;
  height: 200px;
  background-color: var(--bg-secondary-color);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  padding: 10px;
  z-index: 10;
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
  margin-bottom: 20px;
}

// 过渡动画

.fade-in-down-enter-active,
.fade-out-up-leave-active {
  transition: all 0.3s ease;
}

.fade-in-down-enter-from {
  transform: translateY(-20px);
  opacity: 0;
}

.fade-in-down-enter-to {
  transform: translateY(0);
  opacity: 1;
}

.fade-out-up-leave-from {
  transform: translateY(0);
  opacity: 1;
}

.fade-out-up-leave-to {
  transform: translateY(-20px);
  opacity: 0;
}
</style>
