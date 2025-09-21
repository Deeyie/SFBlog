<template>
  <div class="content-wrapper">
    <div class="top">
      <Classification :categories="categories" @selected="handleSelected" />
    </div>
    <el-skeleton
      class="skeleton"
      :loading="loading"
      animated
      :count="pageSize"
      :throttle="300">
      <template #template>
        <div class="video-skeleton">
          <el-skeleton-item
            variant="image"
            style="width: 360px; height: 202.5px" />
          <div style="padding: 14px">
            <el-skeleton-item variant="h3" style="width: 50%" />
            <div
              style="
                display: flex;
                align-items: center;
                justify-items: space-between;
                margin-top: 16px;
                height: 16px;
              ">
              <el-skeleton-item variant="text" style="margin-right: 16px" />
              <el-skeleton-item variant="text" style="width: 30%" />
            </div>
          </div>
        </div>
      </template>
      <template #default>
        <div v-if="!loading">
          <VideoItem
            class="bottom"
            :contentList="videoPage.rows"
            @columnClicked="handleClick" />
          <div class="more" v-if="!noMore">
            <InfiniteScroll :onLoadMore="getMoreVideos" />
          </div>
          <div class="no-content" v-else>你已到达世界的尽头</div>
        </div>
      </template>
    </el-skeleton>
  </div>
</template>
<script setup lang="ts">
import { ref, computed, onBeforeMount } from 'vue'
import VideoItem from './VideoItem.vue'
import Classification from '@/components/Classification.vue'
import { Category, Page, Video } from '@/types'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import { ElMessage, ElMessageBox } from 'element-plus'
import categoriesService, { CategoryPageRequest } from '@/api/categories'
import videosService, { VideoPageRequest } from '@/api/videos'
import InfiniteScroll from '@/components/InfiniteScroll.vue'
import { useRouter } from 'vue-router'

const categories = ref<Category[]>([])
const videoPage = ref<Page<Video>>({
  total: 0,
  rows: []
})

const auth = useAuthStore()
const app = useAppStore()
const router = useRouter()
const loading = ref(true)

const categoryId = ref(null)
const isLoadingMore = ref(false)
const page = ref(1)
const pageSize = ref(6)
const noMore = computed(() => {
  return videoPage.value?.total <= pageSize.value * page.value
})

onBeforeMount(() => {
  getCategories({
    userId: 1,
    themeId: 3
  })
  getVideoList({
    userId: 1,
    page: page.value,
    pageSize: pageSize.value
  })
})

const getMoreVideos = async () => {
  if (isLoadingMore.value || noMore.value) return
  isLoadingMore.value = true
  page.value++

  const params = {
    userId: 1,
    page: page.value,
    pageSize: pageSize.value
  } as VideoPageRequest
  if (categoryId.value) {
    params.categoryId = categoryId.value
  }
  await getVideoList(params)
  isLoadingMore.value = false
}

const handleSelected = (val: number) => {
  if (val === categoryId.value) return
  categoryId.value = val
  if (!val) {
    page.value = 1
    videoPage.value = {
      total: 0,
      rows: []
    }
    const params = {
      userId: 1,
      page: page.value,
      pageSize: pageSize.value
    } as VideoPageRequest
    getVideoList(params)

    return
  }
  const params = {
    userId: 1,
    categoryId: val,
    page: page.value,
    pageSize: pageSize.value
  } as VideoPageRequest
  page.value = 1
  videoPage.value = {
    total: 0,
    rows: []
  }
  getVideoList(params)
}

/**
 * 获取分类列表
 */
async function getCategories(params: CategoryPageRequest) {
  const categoriesRes = await categoriesService.getList(params)
  categories.value = categoriesRes.data
}

// 查询视频列表函数
async function getVideoList(params: VideoPageRequest | null = null) {
  loading.value = true
  const res = await videosService.getList(params)
  if (res.code !== 200) {
    ElMessage.error('获取视频失败')
    return
  }
  if (res.data.rows.length === 0) {
    videoPage.value = res.data
    loading.value = false
    return
  }

  // 对获取的视频进行排序，置顶的排在前面
  const sortedVideos = sortVideos(res.data.rows)

  for (const element of sortedVideos) {
    videoPage.value.rows.push(element)
  }
  videoPage.value.total = res.data.total
  loading.value = false
}

/**
 * 对视频列表进行排序
 * 置顶的排在前面，同为置顶的按更新时间倒序排列
 */
function sortVideos(videos: Video[]) {
  return [...videos].sort((a, b) => {
    // 首先按置顶状态排序
    if (a.pinned && !b.pinned) return -1
    if (!a.pinned && b.pinned) return 1

    // 如果置顶状态相同，则按更新时间倒序排序
    if (a.pinned && b.pinned) {
      return (
        new Date(b.updatedTime).getTime() - new Date(a.updatedTime).getTime()
      )
    }

    // 非置顶的按照创建时间倒序排列
    return new Date(b.createdTime).getTime() - new Date(a.createdTime).getTime()
  })
}

const handleClick = async (item: Video) => {
  if (auth.user?.id !== item.userId && item.locked) {
    await ElMessageBox.confirm(
      '视频已锁定！您不是该视频的发布者，无法观看该视频！',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
      .then(() => {})
      .catch(() => {})
    return
  }
  if (!auth.isOnlined) {
    ElMessage.warning('请先登录')
    app.showLoginForm = true
    return
  }
  // 使用 window.open 在新标签页打开链接
  const route = router.resolve({
    name: 'ViewVideo',
    query: {
      id: item.id
    }
  })
  window.open(route.href, '_blank')
}
</script>
<style scoped>
.content-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-app-color);
}

.top {
  width: calc(100% - 20px);
}

.skeleton {
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
  width: 100%;
  height: 100%;
}

.video-skeleton {
  width: 360px;
  height: 320px;
  padding: 10px;
}

.bottom {
  padding: 10px;
}

.no-content {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100px;
  background-color: var(--bg-app-color);
  color: var(--text-app-color);
  font-size: larger;
  border-radius: 10px;
}

.dialog-header > div {
  width: 100%;
  height: 50px;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  padding-right: 0 !important;
  border-bottom: 1px solid var(--border-color);
  font-size: 24px;
}

.dialog-body {
  width: 100%;
  height: 605px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.dialog-body .uploader-box {
  width: 720px;
  height: 405px;
  margin-top: -10px;
  margin-bottom: 10px;
}

.uploader {
  width: 100%;
  height: 100%;
  position: relative;
}

:deep(.uploader > div.el-upload) {
  position: absolute;
  width: 100% !important;
  height: 100% !important;
}

:deep(.uploader div > div.el-upload-dragger) {
  width: 100% !important;
  height: 100% !important;
  background-color: var(--bg-app-color);
  padding: 0;
}

.upload-tips {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  display: flex;
  justify-content: center;
  align-items: center;
}

.upload-tips > div {
  width: fit-content;
  height: fit-content;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: var(--text-app-color);
  text-align: center;
  font-size: var(--text-size-main);
  user-select: none;
  line-height: 28px;
}

.upload-tips div .el-text {
  font-size: var(--text-size-title);
}

.upload-preview {
  width: 100%;
  height: 100%;
}

.upload-form {
  width: 700px;
  height: fit-content;
  margin-bottom: 10px;
  padding: 10px;
  background-color: var(--bg-app-color);
  display: flex;
  align-items: center;
  font-size: var(--text-size-title);
  border-radius: var(--border-radius);
}

.selection-group {
  height: fit-content;
}

.selection-group li {
  margin-bottom: 5px;
}

.selection-option {
  z-index: 996;
  color: var(--text-main-color);
  margin-right: 10px;
  padding: 5px;
  height: fit-content;
  display: flex;
  align-items: center;
  position: relative;
}

.selection-option div {
  font-size: var(--text-size-app);
  margin-left: 10px;
  display: flex;
  flex-direction: column;
}

.lock-icon {
  position: absolute;
  right: 5%;
  bottom: 15%;
}

.lock-icon svg {
  width: 20px;
  height: 20px;
}

.cover-image {
  width: 50px;
  height: 50px;
}

.dialog-footer {
  width: 100%;
  height: 50px;
  display: flex;
  justify-content: flex-start;
  align-items: center;
}

.dialog-footer .footer-group {
  width: calc(100% - 52px);
  display: flex;
  justify-content: flex-end;
  padding: 10px;
  margin: 0;
  border-radius: var(--border-radius);
  background-color: var(--bg-app-color);
}

.dialog-footer .footer-group button {
  height: 42px;
  margin-right: 10px;
  color: var(--text-color);
  font-size: large;
  display: flex;
  justify-content: center;
  text-align: center;
  align-items: center;
}

.dialog-footer .footer-group button:first-child {
  width: 150px;
  background-color: var(--bg-active-color);
}

.dialog-footer .footer-group button:first-child:hover {
  background-color: var(--bg-hover-color);
}

.dialog-footer .footer-group button:nth-child(2) {
  width: 80px;
  background-color: var(--bg-gray-color);
}

.dialog-footer .footer-group button:nth-child(2):hover {
  background-color: var(--bg-lightBlack-color);
}

.dialog-footer > div {
  width: 100px;
  height: 42px;
  margin-right: 10px;
}
</style>
