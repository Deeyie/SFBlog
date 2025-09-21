<template>
  <div class="blog_main">
    <!-- 公告 -->
    <div class="announcement-wrapper">
      <SvgIcon class="prev_icon" icon="icon-gonggao1" />
      <div class="announcement">
        <TextMarquee
          v-if="announcementTitle"
          height="auto"
          :color="'black'"
          :text="announcementTitle"
          :speed="100"
          :fontSize="'20px'"
          direction="left"
          :delay="500"
          @scrollComplete="handleScrollComplete" />
      </div>
    </div>

    <div class="recommend-wrapper">
      <div class="carousel">
        <!-- 轮播图主体 -->
        <div class="carousel-main">
          <div class="carousel-container" ref="carouselContainer">
            <div
              v-for="(item, index) in articleList"
              :key="item.id"
              class="carousel-item"
              :class="{ active: currentIndex === index }"
              @click="viewsArticle(item.id)">
              <el-image
                :src="item.cover"
                :alt="item.title"
                class="carousel-image"
                @load="getDominantColorWithCanvas(item.cover, index)">
                <template #error>
                  <img src="/loading/loading4.gif" alt="图片加载失败" />
                </template>
                <template #placeholder>
                  <img src="/loading/loading4.gif" alt="图片加载失败" />
                </template>
              </el-image>
            </div>
          </div>
        </div>

        <!-- 轮播图信息栏 -->
        <div
          class="carousel-info"
          :style="{ background: coverColorList[currentIndex] }">
          <div class="carousel-title">
            {{ currentArticle ? currentArticle.title : '加载中...' }}
          </div>
          <div class="carousel-controls">
            <div class="carousel-indicators">
              <span
                v-for="(item, index) in articleList"
                :key="index"
                :class="['indicator-dot', { active: currentIndex === index }]"
                @click.stop="setCarouselIndex(index)">
              </span>
            </div>
            <div class="carousel-buttons">
              <button class="carousel-button prev" @click.stop="prevSlide">
                <SvgIcon icon="icon-zuojiantou" size="20" style="fill: #fff" />
              </button>
              <button class="carousel-button next" @click.stop="nextSlide">
                <SvgIcon icon="icon-youjiantou" size="20" style="fill: #fff" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 公告栏详情-->
      <div class="announcement-board">
        <div class="board-header">
          <h3 class="board-title">
            最新公告 <SvgIcon icon="icon-gonggao1" class="board-icon" />
          </h3>

          <div class="board-more" @click="showMoreAnnouncements">
            更多
            <SvgIcon icon="icon-youjiantou" size="12" />
          </div>
        </div>
        <div class="board-content">
          <div
            v-for="(item, index) in announcementsList.slice(0, 5)"
            :key="item.id"
            class="announcement-item"
            @click="showAnnouncementDetail(item)">
            <div class="announcement-dot"></div>
            <div class="announcement-title">
              <el-tag
                v-if="item.pinned"
                size="small"
                type="danger"
                class="pinned-tag"
                >置顶</el-tag
              >
              {{ item.title }}
            </div>
            <div class="announcement-date">
              {{ formatDate(item.createdTime) }}
            </div>
          </div>
          <div class="empty-placeholder" v-if="announcementsList.length === 0">
            <SvgIcon icon="icon-empty" size="40" />
            <p>暂无公告</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 公告详情弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="currentAnnouncement?.title || '公告详情'"
      width="60%"
      destroy-on-close
      center>
      <div v-if="currentAnnouncement" class="announcement-detail">
        <div class="announcement-meta">
          <span class="announcement-author"
            >发布者：{{ currentAnnouncement.nickname || '管理员' }}</span
          >
          <span class="announcement-time"
            >发布时间：{{
              formattedTime(currentAnnouncement.createdTime)
            }}</span
          >
        </div>
        <div
          class="announcement-content"
          v-html="currentAnnouncement.content"></div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 更多公告弹窗 -->
    <el-dialog
      v-model="moreAnnouncementsVisible"
      title="公告栏"
      width="70%"
      destroy-on-close
      center>
      <div class="announcements-list">
        <div
          v-for="item in paginatedAnnouncements"
          :key="item.id"
          class="announcement-list-item"
          @click="showAnnouncementDetail(item)">
          <div class="announcement-list-title">
            <el-tag
              v-if="item.pinned"
              size="small"
              type="danger"
              class="pinned-tag"
              >置顶</el-tag
            >
            {{ item.title }}
          </div>
          <div class="announcement-list-meta">
            <span>{{ formattedTime(item.createdTime) }}</span>
            <el-tag size="small" type="info">{{
              item.nickname || '管理员'
            }}</el-tag>
          </div>
        </div>
        <div class="empty-list" v-if="allAnnouncementsList.length === 0">
          <SvgIcon icon="icon-empty" size="60" />
          <p>暂无公告</p>
        </div>
      </div>
      <div class="pagination-container">
        <el-pagination
          v-if="allAnnouncementsList.length > 0"
          background
          layout="prev, pager, next"
          :total="allAnnouncementsList.length"
          :page-size="pageSize"
          :current-page="currentPage"
          @current-change="handlePageChange" />
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="moreAnnouncementsVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>

    <div class="wz_main">
      <div class="wz_main_div1">
        <Timeline />
      </div>
      <div class="wz_yc">
        <!-- 博主面板 -->
        <UserAffix />
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import TextMarquee from '@/components/TextMarquee/TextMarquee.vue'
import UserAffix from './UserAffix.vue'
// import Articles from '@/views/article/components/Articles.vue'
import Timeline from './Timeline.vue'
import { ref, onBeforeMount, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import announcementsService, {
  AnnouncementsPageRequest
} from '@/api/announcements'
import videosService, { VideoPageRequest } from '@/api/videos'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Announcement, Article, Video } from '@/types'
import SvgIcon from '@/components/SvgIcon.vue'
import articlesService, { ArticlePageRequest } from '@/api/articles'
import { formattedTime } from '@/utils'

const router = useRouter()
const articleList = ref<Article[]>([])
const videoList = ref<Video[]>([])
const announcementsList = ref<Announcement[]>([])
const announcementTitle = ref('')

// 公告弹窗相关
const dialogVisible = ref(false)
const currentAnnouncement = ref<Announcement | null>(null)

// 更多公告弹窗相关
const moreAnnouncementsVisible = ref(false)
const allAnnouncementsList = ref<Announcement[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const paginatedAnnouncements = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return allAnnouncementsList.value.slice(start, end)
})

// 轮播图
const carouselContainer = ref()
const currentIndex = ref(0)
const autoPlayTimer = ref<number | null>(null)
const coverColorList = ref<string[]>([])
const currentArticle = computed(() =>
  articleList.value.length > 0 ? articleList.value[currentIndex.value] : null
)

const getDominantColorWithCanvas = (imageUrl: string, index: number) => {
  if (!imageUrl || coverColorList.value[index]) {
    return
  }
  const img = new Image()
  img.crossOrigin = 'Anonymous'
  img.src = imageUrl
  img.onload = () => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = img.width
    canvas.height = img.height
    ctx.drawImage(img, 0, 0)

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data
    const colorCount: Record<string, number> = {}

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const color = `${r},${g},${b}`
      colorCount[color] = (colorCount[color] || 0) + 1
    }

    let dominantColor = ''
    let maxCount = 0
    for (const color in colorCount) {
      if (colorCount[color] > maxCount) {
        maxCount = colorCount[color]
        dominantColor = color
      }
    }

    const [r, g, b] = dominantColor.split(',').map(Number)
    if (r > 200 && g > 200 && b > 200) {
      coverColorList.value[index] = 'rgb(0, 0, 0)'
    } else {
      coverColorList.value[index] = `rgb(${r}, ${g}, ${b})`
    }
  }
}

// 设置轮播图索引
const setCarouselIndex = (index: number) => {
  if (index < 0) {
    index = articleList.value.length - 1
  } else if (index >= articleList.value.length) {
    index = 0
  }

  currentIndex.value = index
  updateCarouselPosition()
}

// 更新轮播图位置
const updateCarouselPosition = () => {
  if (carouselContainer.value) {
    const translateX = -currentIndex.value * 100
    carouselContainer.value.style.transform = `translateX(${translateX}%)`
  }
}

// 上一张
const prevSlide = () => {
  setCarouselIndex(currentIndex.value - 1)
  resetAutoPlay()
}

// 下一张
const nextSlide = () => {
  setCarouselIndex(currentIndex.value + 1)
  resetAutoPlay()
}

// 开始自动播放
const startAutoPlay = () => {
  stopAutoPlay()
  autoPlayTimer.value = window.setInterval(() => {
    nextSlide()
  }, 5000)
}

// 停止自动播放
const stopAutoPlay = () => {
  if (autoPlayTimer.value !== null) {
    clearInterval(autoPlayTimer.value)
    autoPlayTimer.value = null
  }
}

// 重置自动播放
const resetAutoPlay = () => {
  stopAutoPlay()
  startAutoPlay()
}

// 格式化日期
const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(date.getDate()).padStart(2, '0')}`
}

// 查看更多公告
const viewMoreAnnouncements = () => {
  router.push({ path: '/announcements' })
}

// 查看公告详情（跳转页面方式，现在改用弹窗）
const viewAnnouncementDetail = (id: number) => {
  router.push({ path: '/announcement', query: { id } })
}

let index = 1
// 处理滚动完成事件
const handleScrollComplete = () => {
  if (index > announcementsList.value.length - 1) {
    index = 0
  }
  announcementTitle.value = announcementsList.value[index].title
  index++
}

onBeforeMount(() => {
  findAnnouncements({ page: 1, pageSize: 5 })
  findArticleList({ page: 1, pageSize: 5 })
  findVideoList({ page: 1, pageSize: 5 })
})

onMounted(() => {
  const popUP = sessionStorage.getItem('popupNotice')

  // 检查本次会话是否已显示过弹窗公告
  if (!popUP) {
    popUpNotice()
    sessionStorage.setItem('popupNotice', 'true') // 记录公告已显示
  }
  startAutoPlay()
})

onBeforeUnmount(() => {
  stopAutoPlay()
})

// 查询相册列表
async function findVideoList(params: VideoPageRequest) {
  const res = await videosService.getList(params)
  if (res.code !== 200) {
    ElMessage.error('获取视频失败')
    return
  }
  videoList.value = res.data.rows
}

async function findArticleList(params: ArticlePageRequest) {
  const res = await articlesService.getList(params)
  if (res.code !== 200) {
    ElMessage.error('获取文章失败')
    return
  }
  articleList.value = res.data.rows
}

const viewsArticle = (id: number) => {
  router.push({ name: 'ArticleRead', query: { id } })
}

//打开新的页面
const viewsVideo = (id: number) => {
  router.push({
    path: '/album',
    query: {
      id
    }
  })
}

//获取公告
const findAnnouncements = async (params: AnnouncementsPageRequest) => {
  const res = await announcementsService.getList(params)
  if (res.code === 200) {
    // 对公告进行排序：首先按照是否置顶排序，然后按照更新时间排序
    announcementsList.value = sortAnnouncements(res.data.rows)
    if (announcementsList.value.length > 0) {
      announcementTitle.value = announcementsList.value[0].title
    }
  } else {
    ElMessage.error(res.message)
  }
}

// 排序公告：置顶的排在前面，同为置顶的按更新时间倒序排列
const sortAnnouncements = (announcements: Announcement[]) => {
  return [...announcements].sort((a, b) => {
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

// 获取所有公告
const fetchAllAnnouncements = async () => {
  try {
    const res = await announcementsService.getList({ page: 1, pageSize: 100 })
    if (res.code === 200) {
      allAnnouncementsList.value = sortAnnouncements(res.data.rows)
    } else {
      ElMessage.error(res.message)
    }
  } catch (error) {
    console.error('获取公告列表失败', error)
    ElMessage.error('获取公告列表失败')
  }
}

// 处理分页变化
const handlePageChange = (page: number) => {
  currentPage.value = page
}

// 显示公告详情弹窗
const showAnnouncementDetail = (announcement: Announcement) => {
  currentAnnouncement.value = announcement
  dialogVisible.value = true
  moreAnnouncementsVisible.value = false // 关闭更多公告弹窗
}

// 显示更多公告弹窗
const showMoreAnnouncements = async () => {
  moreAnnouncementsVisible.value = true
  currentPage.value = 1

  if (allAnnouncementsList.value.length === 0) {
    await fetchAllAnnouncements()
  }
}

const popUpNotice = async () => {
  const res = await announcementsService.getPopupNotice()
  if (res.code !== 200) {
    return
  }
  const popUPNoticeList = res.data

  if (popUPNoticeList != null && popUPNoticeList.length > 0) {
    for (const popup of popUPNoticeList) {
      ElMessageBox({
        title: popup.title,
        message: popup.content,
        showClose: false,
        customClass: 'custom-announcement', // 应用自定义类
        confirmButtonText: '我知道了',
        confirmButtonClass: 'custom-button', // 自定义按钮类
        dangerouslyUseHTMLString: true
      })
    }
  }
}
</script>
<style scoped>
.announcement-wrapper {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  height: 50px;
  background-color: #fff;
  margin: 10px auto 0 auto;
  border-radius: 10px;
  border: #000 solid 1px;
}

.prev_icon {
  width: 30px;
  height: 100%;
  border-radius: 100%;
  margin-left: 10px;
}

.announcement {
  width: calc(100% - 50px);
  max-width: calc(100% - 50px);
  display: flex;
  align-items: center;
}

.suffix_icon {
  width: 50px;
  height: 100%;
  cursor: pointer;
  border-radius: 100%;
}

.suffix_icon:hover {
  background-color: #687bf2;
  color: #fff;
}

/* 轮播图样式 */
.carousel {
  margin: 10px auto;
  width: 70%;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  background-image: url('/loading/loading4.gif');
}

.carousel-main {
  width: 100%;
  height: 400px;
  position: relative;
  overflow: hidden;
}

.carousel-container {
  display: flex;
  width: 100%;
  height: 100%;
  transition: transform 0.5s ease;
}

.carousel-item {
  min-width: 100%;
  height: 100%;
  flex-shrink: 0;
  cursor: pointer;
  position: relative;
}

.carousel-image {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.carousel-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  transition: all 0.3s;
}

.carousel-arrow:hover {
  background-color: rgba(0, 0, 0, 0.7);
}

.carousel-arrow-left {
  left: 20px;
}

.carousel-arrow-right {
  right: 20px;
}

.carousel-info {
  background-color: #121212;
  color: white;
  padding: 15px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.carousel-title {
  font-size: 18px;
  font-weight: bold;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.carousel-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.carousel-indicators {
  display: flex;
  gap: 8px;
}

.indicator-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.4);
  cursor: pointer;
  transition: all 0.3s;
}

.indicator-dot.active {
  width: 20px;
  border-radius: 4px;
  background-color: #ff5c7c;
}

.carousel-buttons {
  display: flex;
  gap: 10px;
}

.carousel-button {
  background-color: rgba(255, 255, 255, 0.2);
  border: none;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: white;
  transition: all 0.3s;
}

.carousel-button:hover {
  background-color: rgba(255, 255, 255, 0.4);
}

.el-carousel {
  width: 80%;
  border-radius: 10px;
}

.line-clamp {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}

.el-carousel__item {
  color: #000;
  letter-spacing: 1px;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
}

.el-carousel__item a {
  cursor: pointer;
  color: #000;
  text-decoration: none;
}

.el-carousel__item a:hover {
  color: #687bf2;
}

/* ----------------------- */

.blog_main {
  width: 80%;
  margin: 0 auto;
  user-select: none;
  min-height: 1000px;
}

.recommend-wrapper {
  user-select: none;
  margin: 10px auto;
  display: flex;
  justify-content: space-between;
}

.image_item {
  background-color: rgba(134, 174, 197, 0.3);
  width: 100%;
  height: 140%;
}

.hot-articles {
  /* background-color: #fff; */
  height: 100%;
  width: calc(50% - 10px);
  border-radius: 10px;
  cursor: pointer;
  position: relative;
}

.title-mask {
  position: absolute;
  width: 100%;
  background-color: rgba(0, 0, 0, 0.8);
  color: #fff;
  font-size: 20px;
  height: 20%;
  bottom: 0px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  /* transform: translateY(100%); */
  animation: slideOutToBottom 0.5s ease-in-out forwards;
}

.title {
  padding: 10px;
  text-align: left;
}

.videoList {
  height: 100%;
  width: calc(50% - 10px);
  overflow: hidden;
  border-radius: 10px;
  cursor: pointer;
}

.videoList_item {
  height: 100%;
  width: 100%;
}

.image {
  height: 100%;
  width: 100%;
}

.centered-text {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 20px;
  color: aliceblue;
  margin-top: -5%;
}
/* ----------------------- */

#stars {
  position: relative;
  background: transparent;
  width: 200rem;
  height: 200rem;
}

#stars::after {
  content: '';
  position: absolute;
  top: -10rem;
  left: -100rem;
  width: 100%;
  height: 100%;
  animation: animStarRotate 90s linear infinite;
  background-image: radial-gradient(#ffffff 1px, transparent 1%);
  background-size: 50px 50px;
}

#stars::before {
  content: '';
  position: absolute;
  top: 0;
  left: -50%;
  width: 170%;
  height: 500%;
  animation: animStar 60s linear infinite;
  background-image: radial-gradient(#ffffff 1px, transparent 1%);
  background-size: 50px 50px;
  opacity: 0.5;
}

@keyframes gradient_301 {
  0% {
    background-position: 0% 50%;
  }

  50% {
    background-position: 100% 50%;
  }

  100% {
    background-position: 0% 50%;
  }
}

@keyframes animStar {
  from {
    transform: translateY(0);
  }

  to {
    transform: translateY(-135rem);
  }
}

@keyframes animStarRotate {
  from {
    transform: rotate(360deg);
  }

  to {
    transform: rotate(0);
  }
}

@keyframes pulse_3011 {
  0% {
    transform: scale(0.75);
    box-shadow: 0 0 0 0 rgba(0, 0, 0, 0.7);
  }

  70% {
    transform: scale(1);
    box-shadow: 0 0 0 10px rgba(0, 0, 0, 0);
  }

  100% {
    transform: scale(0.75);
    box-shadow: 0 0 0 0 rgba(0, 0, 0, 0);
  }
}
/* **************** */

.introduce {
  height: 140%;
}

.wz_main {
  display: flex;
  justify-content: space-between;
  margin: 20px auto;
  user-select: none;
}

.wz_main_div1 {
  width: 80%;
  background-color: #ecf5ff;
  border-radius: 10px;
}

.wz_yc {
  display: flex;
  flex-direction: column;
  width: 18%;
}

@media (max-width: 1200px) {
  .wz_main {
    width: 100%;
    justify-content: center;
  }

  .wz_main_div1 {
    width: 100%;
  }

  .wz_yc {
    display: none !important;
  }
  .recommend-wrapper {
    display: none !important;
  }

  .announcement-wrapper {
    width: 100%;
  }
}

.articleClassification {
  background-color: #fff;
  height: 40px;
  line-height: 40px;
  margin-bottom: 2%;
  border-radius: 10px;
  display: flex;
}

.gd {
  margin-top: 10px;
  margin-bottom: 10px;
  cursor: pointer;
}

.gd:hover {
  color: #2853df;
}

.articleClassification_dvi {
  padding: 5px 15px;
  margin: 0 0 0 10px;
  color: #000;
  font-size: 16px;
  border-radius: 10px;
  cursor: pointer;
}

.articleClassification_dvi:hover {
  background-color: #2853df;
  color: #fff;
}

.liBgc {
  background-color: #425aef;
  color: #fff !important;
}

/* 公告栏详情样式 */
.announcement-board {
  width: 28%;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.board-header {
  display: flex;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
  color: var(--text-main-color);
}

.board-icon {
  margin-right: 8px;
  font-size: 20px;
}

.board-title {
  display: flex;
  align-items: center;
  flex-grow: 1;
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.board-more {
  font-size: 12px;
  color: #999;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.board-more:hover {
  color: #ff6699;
}

.board-content {
  padding: 10px 15px;
  height: 300px;
  overflow-y: auto;
}

.announcement-item {
  display: flex;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px dashed #f0f0f0;
  cursor: pointer;
}

.announcement-item:last-child {
  border-bottom: none;
}

.announcement-item:hover .announcement-title {
  color: #ff6699;
}

.announcement-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: #ff6699;
  margin-right: 10px;
  flex-shrink: 0;
}

.announcement-title {
  flex-grow: 1;
  font-size: 14px;
  color: #333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.3s;
  display: flex;
  align-items: center;
}

.announcement-date {
  font-size: 12px;
  color: #999;
  margin-left: 10px;
  flex-shrink: 0;
}

.empty-placeholder {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
}

.empty-placeholder p {
  margin-top: 10px;
  font-size: 14px;
}

/* 公告详情弹窗样式 */
:deep(.el-dialog__header) {
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 15px;
  margin-bottom: 0;
}

:deep(.el-dialog__title) {
  font-weight: 600;
  font-size: 18px;
  color: #333;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

.announcement-detail {
  max-height: 60vh;
  overflow-y: auto;
}

.announcement-meta {
  margin-bottom: 15px;
  color: #999;
  font-size: 14px;
  display: flex;
  justify-content: space-between;
}

.announcement-content {
  line-height: 1.6;
  color: #333;
}

.announcement-content :deep(img) {
  max-width: 100%;
  height: auto;
}

.announcement-content :deep(a) {
  color: #ff6699;
  text-decoration: none;
}

.announcement-content :deep(a:hover) {
  text-decoration: underline;
}

.announcement-content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 15px 0;
}

.announcement-content :deep(th),
.announcement-content :deep(td) {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: left;
}

.announcement-content :deep(th) {
  background-color: #f2f2f2;
}

/* 更多公告弹窗样式 */
.announcements-list {
  min-height: 400px;
  max-height: 60vh;
  overflow-y: auto;
}

.announcement-list-item {
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background-color 0.3s;
}

.announcement-list-item:hover {
  background-color: #f9f9f9;
}

.announcement-list-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.announcement-list-item:hover .announcement-list-title {
  color: #ff6699;
}

.announcement-list-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #999;
}

.empty-list {
  height: 400px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
}

.empty-list p {
  margin-top: 15px;
  font-size: 16px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.el-carousel {
  width: 80%;
  border-radius: 10px;
}

.line-clamp {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}

.el-carousel__item {
  color: #000;
  letter-spacing: 1px;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
}

.el-carousel__item a {
  cursor: pointer;
  color: #000;
  text-decoration: none;
}

.el-carousel__item a:hover {
  color: #687bf2;
}

/* ----------------------- */

.blog_main {
  width: 80%;
  margin: 0 auto;
  user-select: none;
  min-height: 1000px;
}

.recommend-wrapper {
  user-select: none;
  margin: 10px auto;
  display: flex;
  justify-content: space-between;
}

@media (max-width: 1200px) {
  .wz_main {
    width: 100%;
    justify-content: center;
  }

  .wz_main_div1 {
    width: 100%;
  }

  .wz_yc {
    display: none !important;
  }
  .recommend-wrapper {
    display: none !important;
  }

  .announcement-wrapper {
    width: 100%;
  }
}

.articleClassification {
  background-color: #fff;
  height: 40px;
  line-height: 40px;
  margin-bottom: 2%;
  border-radius: 10px;
  display: flex;
}

.gd {
  margin-top: 10px;
  margin-bottom: 10px;
  cursor: pointer;
}

.gd:hover {
  color: #2853df;
}

.articleClassification_dvi {
  padding: 5px 15px;
  margin: 0 0 0 10px;
  color: #000;
  font-size: 16px;
  border-radius: 10px;
  cursor: pointer;
}

.articleClassification_dvi:hover {
  background-color: #2853df;
  color: #fff;
}

.liBgc {
  background-color: #425aef;
  color: #fff !important;
}

.pinned-tag {
  margin-right: 5px;
  font-size: 12px;
  padding: 0 4px;
  height: 20px;
  line-height: 18px;
  vertical-align: middle;
}
</style>
