<template>
  <div class="video-view-page" v-if="video" :key="$route.fullPath">
    <!-- 主要内容区域 - 左右两栏布局 -->
    <div class="main-content">
      <!-- 左侧内容区域 -->
      <div class="left-column">
        <!-- 视频信息 -->
        <div class="video-info">
          <h1 class="video-title">{{ video?.title }}</h1>
          <div class="video-stats">
            <span class="play-count">
              <SvgIcon icon="icon-shipin" />
              {{ formatNumber(video?.views) }}
            </span>
            <span class="publish-time">{{
              formattedTime(video?.createdTime)
            }}</span>
          </div>
        </div>
        <!-- 视频播放器 -->
        <div class="video-player-container">
          <VideoPlayer
            v-if="video"
            :videoSrc="video?.url"
            :autoplay="autoplay"
            :loop="loop"
            ref="playerRef" />
        </div>
        <div class="video-info">
          <!-- 视频操作按钮 -->
          <div class="video-actions">
            <div class="action-button">
              <SvgIcon
                icon="icon-zan"
                @click="liked"
                :style="{
                  fill: likedVideoIdList.includes(video?.id)
                    ? 'var(--bg-active-color)'
                    : ''
                }" />
              <span>{{ video?.likes }}</span>
            </div>
            <div class="action-button">
              <SvgIcon icon="icon-fenxiang" @click="clickShare" />
              <span>{{ video?.shares }}</span>
            </div>
          </div>
        </div>

        <!-- 视频描述 -->
        <div class="video-description">
          <div class="description-text">{{ video?.description }}</div>
          <!-- <div class="tags">
            <span
              v-for="(tag, index) in videoData.tags"
              :key="index"
              class="tag">
              {{ tag }}
            </span>
          </div> -->
        </div>
      </div>

      <!-- 右侧内容区域 -->
      <div class="right-column">
        <!-- 评论区 -->
        <div class="comment-section">
          <!-- 评论列表 -->
          <div class="comment-list">
            <CommentTree
              v-if="video"
              ref="commentTreeRef"
              :themeId="3"
              :contentId="video?.id"
              :pageSize="5"
              :needScroll="true"
              :height="550">
              <!-- 评论输入框 -->
              <div class="comment-input-container">
                <el-image
                  class="user-avatar"
                  :src="auth.user?.avatar"
                  alt="用户头像">
                  <template #error>
                    <img src="/image/noneimg.png" alt="加载失败" />
                  </template>
                </el-image>
                <div class="comment-input-wrapper">
                  <CommentInput @publish-content="handleReply" />
                </div>
              </div>
            </CommentTree>
          </div>
        </div>
        <!-- 视频作者信息 -->
        <!-- <div class="author-info">
          <div class="author-avatar">
            <img :src="video?.avatar" alt="作者头像" />
          </div>
          <div class="author-details">
            <div class="author-name">
              {{ video?.nickname }}
              <span class="author-tag">{{ video?.biography }}</span>
            </div>
          </div>
        </div>

        <div class="recommendation-header">
          <span>精彩推荐</span>
        </div>
        <div class="recommendation-list">
          <div
            v-for="(video, index) in videoList"
            :key="index"
            class="recommendation-item"
            @click="goToVideo(video.id)">
            <div class="recommendation-thumbnail">
              <img :src="video?.cover" alt="视频缩略图" />
              <div class="video-duration">{{ video?.description }}</div>
            </div>
            <div class="recommendation-info">
              <div class="recommendation-title">{{ video?.title }}</div>
              <div class="recommendation-uploader">
                <span></span>
              </div>
              <div class="recommendation-stats">
                <span>{{ video.views }}播放</span>
                <span>{{ video.likes }}点赞</span>
              </div>
            </div>
          </div>
        </div> -->
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import videosService, { VideoPageRequest } from '@/api/videos'
import likesService, { LikedObject } from '@/api/likes'
// import usersService from '@/api/users'
import { formatNumber, formattedTime, useCompRef } from '@/utils'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { User, Video } from '@/types'
import CommentInput from '@/components/comments/CommentInput.vue'
import CommentTree from '@/components/comments/CommentTree.vue'
import commentsService, { CommentRequest, Theme } from '@/api/comments'
import { ElMessage } from 'element-plus'
import SvgIcon from '@/components/SvgIcon.vue'
import eventBus from '@/utils/eventBus'

const route = useRoute()
const router = useRouter()
const video = ref<Video>()
const videoList = ref<Video[]>([])
const likedVideoIdList = ref<number[]>([])
const author = ref<User>()
const auth = useAuthStore()
const commentTreeRef = useCompRef(CommentTree)

// 播放器配置
const autoplay = ref(false)
const loop = ref(false)

// 播放器引用
const playerRef = ref(null)

const goToVideo = async (id: number) => {
  router.push({
    name: 'ViewVideo',
    query: {
      id
    }
  })
}

// 点赞图片
const liked = async () => {
  const params: LikedObject = {
    theme: 'videos',
    userId: auth.user?.id,
    contentId: video.value?.id
  }
  // 发送点赞请求到服务端
  try {
    const res = await likesService.clickLikes(params)
    if (res.code !== 200) {
      ElMessage.error('遇到错误，请稍后再试')
      return
    }
    if (likedVideoIdList.value.includes(video.value?.id)) {
      likedVideoIdList.value = likedVideoIdList.value.filter(
        (id) => id !== video.value?.id
      )
      video.value.likes--
    } else {
      likedVideoIdList.value.push(video.value?.id)
      video.value.likes++
      ElMessage({
        offset: 400,
        message: '谢谢你的点赞',
        type: 'success',
        grouping: true
      })
    }
  } catch (e) {}
}

const clickShare = () => {
  navigator.clipboard.writeText(window.location.href).then(() => {
    ElMessage.success('复制成功')
  })
}

const handleReply = async (val: string) => {
  const params: CommentRequest = {
    theme: Theme.videos,
    content: val,
    userId: auth.user?.id,
    contentId: video?.value.id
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

const getVideo = async (id: number) => {
  const res = await videosService.getDetail(id)
  if (auth.user.id !== res.data.userId && res.data.locked) {
    router.push({ name: 'Inhibit' })
    return
  }
  if (res.code !== 200) {
    ElMessage.error('获取视频失败')
    return
  }
  video.value = res.data
}

const getVideoList = async () => {
  const params: VideoPageRequest = {
    categoryId: video.value?.categoryId,
    page: 1,
    pageSize: 10
  }
  const res = await videosService.getList(params)
  if (res.code !== 200) {
    ElMessage.error('获取更多视频失败')
    return
  }
  videoList.value = res.data.rows.filter((item) => item.id !== video.value.id)
}

const getLikedIdList = async () => {
  const res = await likesService.getList({
    theme: 'videos',
    userId: auth.user?.id
  })
  if (res.code !== 200) {
    ElMessage.error('获取点赞列表失败')
    return
  }
  likedVideoIdList.value = res.data
}

const getData = async () => {
  const id = Number(route.query.id)
  if (!id) {
    router.push({ name: 'Videos' })
  }
  await getVideo(id)
  await getVideoList()
  await getLikedIdList()
}

onMounted(() => {
  getData()
})
// onBeforeRouteUpdate((to, from, next) => {
//   getData()
//   next()
// })
</script>

<style scoped>
.video-view-page {
  max-width: 1200px;
  margin: 10px auto 0 auto;
  padding: 20px;
  font-family: 'Microsoft YaHei', sans-serif;
  color: #333;
  background-color: #f4f4f4;
}

/* 主要内容区域 - 左右两栏布局 */
.main-content {
  display: flex;
  gap: 20px;
}

.video-player-container {
  width: 100%;
  background-color: #000;
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.video-player {
  width: 100%;
  position: relative;
}

.video-placeholder {
  width: 100%;
  padding-top: 56.25%; /* 16:9 比例 */
  background-color: #000;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.video-controls {
  position: absolute;
  top: 0;
  left: calc(100% - 100px);
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.play-button {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.play-icon {
  width: 0;
  height: 0;
  border-style: solid;
  border-width: 15px 0 15px 25px;
  border-color: transparent transparent transparent #fff;
  margin-left: 5px;
}

.video-progress {
  background-color: #141414;
  padding: 8px 12px;
  color: #fff;
}

.progress-bar {
  height: 4px;
  background-color: #4d4d4d;
  border-radius: 2px;
  margin-bottom: 8px;
  position: relative;
}

.progress-inner {
  height: 100%;
  background-color: #00a1d6;
  border-radius: 2px;
  position: absolute;
}

.time-info {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #ccc;
}

.video-quality {
  background-color: rgba(255, 255, 255, 0.1);
  padding: 2px 6px;
  border-radius: 2px;
}

.video-settings {
  display: flex;
  gap: 15px;
}

/* 视频信息样式 */
.video-info {
  padding: 20px;
}

.video-title {
  font-size: 18px;
  font-weight: bold;
  margin: 0 0 10px 0;
}

.video-stats {
  display: flex;
  gap: 15px;
  color: #999;
  font-size: 14px;
}

.play-count {
  display: flex;
  align-items: center;
}

.play-count svg {
  width: 20px;
  height: 20px;
  fill: #999;
}

.publish-time {
  display: flex;
  align-items: center;
  margin-left: 10px;
}

.author-info {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.author-avatar img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  margin-right: 12px;
}

.author-name {
  font-weight: bold;
  margin-bottom: 5px;
}

.author-tag {
  background-color: #f4f4f4;
  color: #999;
  font-size: 12px;
  padding: 1px 5px;
  border-radius: 3px;
  margin-left: 8px;
}

.video-actions {
  display: flex;
}

.action-button {
  display: flex;
  align-items: center;
  width: 60px;
  margin-right: 50px;
  cursor: pointer;
  color: #757575;
}

.action-button svg {
  width: 24px;
  height: 24px;
  margin-right: 5px;
}

.action-button:hover svg {
  color: var(--bg-hover-color);
  fill: var(--bg-hover-color);
}

/* 左右两栏样式 */
.left-column {
  flex: 3;
}

.right-column {
  flex: 2;
  width: 320px;
  /* flex-shrink: 0; */
}

.video-info {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.video-description {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.description-text {
  font-size: 14px;
  line-height: 1.6;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  background-color: #f4f4f4;
  color: #00a1d6;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
}

.comment-section {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.comment-input-container {
  display: flex;
}

.user-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  margin-top: 5px;
  margin-right: 12px;
}

.user-avatar img {
  width: 60px;
  height: 60px;
}

.comment-input-wrapper {
  flex: 1;
  position: relative;
}

/* .comment-input {
  width: 100%;
  height: 40px;
  border: 1px solid #e5e9ef;
  border-radius: 4px;
  padding: 0 70px 0 12px;
  font-size: 14px;
} */

.comment-submit {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background-color: #00a1d6;
  color: #fff;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
}

.comment-user-avatar img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 12px;
}

.comment-content {
  flex: 1;
}

.comment-user-info {
  margin-bottom: 5px;
}

.comment-username {
  font-weight: bold;
  font-size: 14px;
  margin-right: 8px;
}

.comment-time {
  color: #99a2aa;
  font-size: 12px;
}

.comment-text {
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 8px;
}

.comment-actions {
  display: flex;
  gap: 15px;
  color: #99a2aa;
  font-size: 12px;
}

.comment-like,
.comment-dislike,
.comment-reply {
  cursor: pointer;
}

.comment-like,
.comment-dislike {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 右侧推荐样式 */

.recommendation-header {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 15px;
}

.recommendation-item {
  display: flex;
  margin-bottom: 15px;
  cursor: pointer;
}

.recommendation-thumbnail {
  width: 160px;
  height: 90px;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
  margin-right: 10px;
  flex-shrink: 0;
}

.recommendation-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.video-duration {
  position: absolute;
  bottom: 5px;
  right: 5px;
  background-color: rgba(0, 0, 0, 0.7);
  color: #fff;
  font-size: 12px;
  padding: 0 4px;
  border-radius: 2px;
}

.recommendation-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.recommendation-title {
  font-size: 14px;
  line-height: 1.4;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.recommendation-uploader {
  font-size: 12px;
  color: #99a2aa;
  margin-bottom: 4px;
}

.recommendation-stats {
  font-size: 12px;
  color: #99a2aa;
  display: flex;
  gap: 10px;
}

/* 响应式调整 */
@media (max-width: 1200px) {
  .main-content {
    flex-direction: column;
  }

  .right-column {
    width: 100%;
  }

  .recommendation-item {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .video-actions {
    flex-wrap: wrap;
  }

  .action-button {
    margin-bottom: 10px;
  }

  .author-info {
    flex-direction: column;
    align-items: flex-start;
  }

  .follow-button {
    margin-left: 0;
    margin-top: 10px;
  }
}
</style>
