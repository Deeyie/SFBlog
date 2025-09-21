<template>
  <div class="background-wrapper">
    <div class="search-results-container">
      <div class="search-header">
        <!-- 搜索历史组件 -->
        <!-- <SearchHistory
          v-if="showHistory"
          @history-click="handleHistoryClick"
          ref="searchHistoryRef" /> -->

        <div class="filter-container">
          <div class="custom-tabs">
            <div class="tabs-list">
              <div
                v-for="tab in tabs"
                :key="tab.name"
                :class="['tab-item', activeTab === tab.name ? 'active' : '']"
                @click="handleTabClick(tab.name)"
                ref="tabItems">
                {{ tab.label }}
                <span v-if="tab.count > 0" class="tab-count">{{
                  tab.count
                }}</span>
              </div>
              <div class="tab-indicator" ref="tabIndicator"></div>
            </div>
          </div>
          <!-- <div class="filter-options">
            <div class="filter-item active">综合排序</div>
            <div class="filter-item">最多播放</div>
            <div class="filter-item">最新发布</div>
            <div class="filter-item">最多弹幕</div>
            <div class="filter-item">最多收藏</div>
            <div class="more-options">
              更多筛选
              <i class="el-icon-arrow-down"></i>
            </div>
          </div> -->
        </div>
      </div>

      <el-empty v-if="loading" description="加载中...">
        <template #image>
          <RunningSquirrel />
        </template>
      </el-empty>

      <el-empty
        v-else-if="!hasResults"
        description="没有找到相关内容，请尝试其他关键词"></el-empty>

      <div v-else class="results-container">
        <!-- 文章结果 -->
        <div
          v-if="
            (showTab('all') || showTab('articles')) &&
            articlesPage.rows.length > 0
          "
          class="result-section">
          <h2 v-if="showTab('all') && articlesPage.rows.length > 0">文章</h2>
          <div class="result-list">
            <div
              v-for="item in articlesPage.rows"
              :key="'article-' + item.id"
              class="result-item">
              <div class="result-card" @click="viewContent('article', item)">
                <div class="result-image" v-if="item.cover">
                  <el-image :src="item.cover" fit="cover">
                    <template #error>
                      <div class="image-placeholder">
                        <SvgIcon icon="icon-a-shapedocumentpressedfalse" />
                      </div>
                    </template>
                  </el-image>
                </div>
                <div class="result-info">
                  <h3 class="result-title">{{ item.title }}</h3>
                  <p class="result-desc">
                    {{ truncateContent(item.description) }}
                  </p>
                  <div class="result-meta">
                    <div class="author-info">
                      <div class="author-avatar">
                        <el-image :src="item.avatar" fit="cover">
                          <template #error>
                            <img
                              src="/image/default.png"
                              alt="默认头像"
                              style="width: 100%; height: 100%" />
                          </template>
                        </el-image>
                      </div>
                      <div class="author-name">{{ item.author }}</div>
                    </div>
                    <div class="stats-info">
                      <span
                        ><SvgIcon icon="icon-shizhong" size="20" />
                        {{
                          formattedTime(item.createdTime, 'yyyy-MM-dd')
                        }}</span
                      >
                      <span
                        ><SvgIcon
                          icon="icon-a-shapeeyesopenpressedfalse"
                          size="20" />
                        {{ formatNumber(item.views) }}</span
                      >
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 相册结果 -->
        <div
          v-if="
            (showTab('all') || showTab('albums')) && albumsPage.rows.length > 0
          "
          class="result-section">
          <h2 v-if="showTab('all') && albumsPage.rows.length > 0">相册</h2>
          <div class="result-list">
            <div
              v-for="item in albumsPage.rows"
              :key="'album-' + item.id"
              class="result-item">
              <div class="result-card" @click="viewContent('album', item)">
                <div class="result-image">
                  <el-image :src="item.cover" fit="cover">
                    <template #error>
                      <div class="image-placeholder">
                        <SvgIcon icon="icon-a-shapealbumpressedfalse" />
                      </div>
                    </template>
                  </el-image>
                </div>
                <div class="result-info">
                  <h3 class="result-title">{{ item.name }}</h3>
                  <p class="result-desc">
                    {{ item.description || '暂无描述' }}
                  </p>
                  <div class="result-meta">
                    <span
                      ><SvgIcon icon="icon-shizhong" size="20" />
                      {{ formattedTime(item.createdTime, 'yyyy-MM-dd') }}</span
                    >
                    <span
                      ><SvgIcon
                        icon="icon-a-shapealbumpressedfalse"
                        size="20" />
                      {{ item.photoCount }}</span
                    >
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 视频结果 -->
        <div
          v-if="
            (showTab('all') || showTab('videos')) && videosPage.rows.length > 0
          "
          class="result-section">
          <h2 v-if="showTab('all') && videosPage.rows.length > 0">视频</h2>
          <div class="result-list">
            <div
              v-for="item in videosPage.rows"
              :key="'video-' + item.id"
              class="result-item">
              <div class="result-card" @click="viewContent('video', item)">
                <div class="result-image">
                  <el-image :src="item.cover" fit="cover">
                    <template #error>
                      <div class="image-placeholder">
                        <SvgIcon icon="icon-shipin4" size="100px" />
                      </div>
                    </template>
                    <template #placeholder>
                      <div class="image-placeholder">
                        <SvgIcon icon="icon-shipin4" size="100px" />
                      </div>
                    </template>
                  </el-image>
                  <div class="mask">
                    <div class="video-stats">
                      <div class="video-views">
                        <SvgIcon icon="icon-shipin" size="20" />
                        {{ formatNumber(item.views) }}
                      </div>
                      <div class="video-comments">
                        <SvgIcon icon="icon-pinglun1" size="20" />
                        {{ formatNumber(item.comments) }}
                      </div>
                    </div>
                    <div class="video-duration">
                      {{
                        item.duration
                          ? formatMillisecondsToTime(item.duration)
                          : '未知'
                      }}
                    </div>
                  </div>
                </div>
                <div class="result-info">
                  <h3 class="result-title">{{ item.title }}</h3>
                  <div class="author-info">
                    <div class="author-avatar">
                      <el-image :src="item.avatar" fit="cover">
                        <template #error>
                          <img
                            src="/image/default.png"
                            alt="默认头像"
                            style="width: 100%; height: 100%" />
                        </template>
                      </el-image>
                    </div>
                    <div class="author-name">{{ item.nickname }}</div>
                    <div class="publish-time">
                      {{ formattedTime(item.createdTime, 'yyyy-MM-dd') }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 帖子结果 -->
        <div
          v-if="
            (showTab('all') || showTab('notes')) && notesPage.rows.length > 0
          "
          class="result-section">
          <h2 v-if="showTab('all') && notesPage.rows.length > 0">云笺</h2>
          <div class="result-list">
            <div
              v-for="item in notesPage.rows"
              :key="'note-' + item.id"
              class="result-item">
              <div class="result-card">
                <!-- <div class="result-image" v-if="hasAttachments(item)">
                  <el-image :src="getFirstAttachmentUrl(item)" fit="cover">
                    <template #error>
                      <div class="image-placeholder">
                        <SvgIcon icon="icon-shuoshuo" />
                      </div>
                    </template>
                  </el-image>
                </div> -->
                <div class="result-info">
                  <p class="result-desc">
                    {{ truncateContent(item.content) }}
                  </p>
                  <div class="result-meta">
                    <div class="author-info">
                      <div class="author-avatar">
                        <el-image :src="item.avatar" fit="cover">
                          <template #error>
                            <img
                              src="/image/default.png"
                              alt="默认头像"
                              style="width: 100%; height: 100%" />
                          </template>
                        </el-image>
                      </div>
                      <div class="author-name">{{ item.publisher }}</div>
                    </div>
                    <div class="stats-info">
                      <span
                        ><SvgIcon icon="icon-shizhong" size="20" />
                        {{
                          formattedTime(item.createdTime, 'yyyy-MM-dd')
                        }}</span
                      >
                      <span
                        ><SvgIcon icon="icon-praise" size="18" />
                        {{ formatNumber(item.likes) }}</span
                      >
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        v-if="hasResults && activeTab !== 'all'"
        class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[8, 16, 24, 32]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="currentItems"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import SvgIcon from '@/components/SvgIcon.vue'
import { Article, Note, Album, Video, PageRequest, Page } from '@/types'
import SearchHistory from './SearchHistory.vue'
import { useAuthStore } from '@/stores/auth'
import { formattedTime, formatNumber, formatMillisecondsToTime } from '@/utils'
// Services
import articlesService, { ArticlePageRequest } from '@/api/articles'
import videosService from '@/api/videos'
import notesService, { NoteQuery } from '@/api/notes'
import albumsService from '@/api/albums'

import { useAppStore } from '@/stores/app'
import RunningSquirrel from '@/components/RunningSquirrel.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const app = useAppStore()

// DOM引用
const tabItems = ref<HTMLElement[]>([])
const tabIndicator = ref<HTMLElement | null>(null)
const searchHistoryRef = ref<InstanceType<typeof SearchHistory> | null>(null)

// State
const searchQuery = ref('')
const activeTab = ref('all')
const loading = ref(true)
const currentPage = ref(1)
const pageSize = ref(10)
const totalItems = ref(0)
const currentItems = ref(0)
const showHistory = ref(true)

// Results
const articlesPage = ref<Page<Article>>({ total: 0, rows: [] })
const videosPage = ref<Page<Video>>({ total: 0, rows: [] })
const notesPage = ref<Page<Note>>({ total: 0, rows: [] })
const albumsPage = ref<Page<Album>>({ total: 0, rows: [] })

// Computed
const hasResults = computed(() => {
  return (
    articlesPage.value.rows.length > 0 ||
    videosPage.value.rows.length > 0 ||
    notesPage.value.rows.length > 0 ||
    albumsPage.value.rows.length > 0
  )
})

const tabs = computed(() => [
  { name: 'all', label: '综合', count: totalItems.value },
  { name: 'articles', label: '文章', count: articlesPage.value.total },
  { name: 'videos', label: '视频', count: videosPage.value.total },
  { name: 'albums', label: '相册', count: albumsPage.value.total },
  { name: 'notes', label: '帖子', count: notesPage.value.total }
])

// Methods
const showTab = (tab: string): boolean => {
  return activeTab.value === tab || activeTab.value === 'all'
}

const handleTabClick = (tabName: string): void => {
  if (activeTab.value !== tabName) {
    activeTab.value = tabName
    currentPage.value = 1
    fetchResults()

    // 更新指示器位置
    nextTick(() => {
      updateTabIndicator()
    })
  }
}

const truncateContent = (
  content: string | null | undefined,
  length = 100
): string => {
  if (!content) return '暂无内容'
  return content.length > length
    ? content.substring(0, length) + '...'
    : content
}

const viewContent = (
  type: 'article' | 'video' | 'note' | 'album',
  item: Article | Video | Note | Album
): void => {
  if (!auth.isOnlined) {
    ElMessage.warning('请先登录')
    app.showLoginForm = true
    return
  }
  switch (type) {
    case 'article':
      router.push({ name: 'ArticleRead', query: { id: item.id } })
      break
    case 'video':
      router.push({ name: 'ViewVideo', query: { id: item.id } })
      break
    case 'note':
      router.push({ name: 'NoteRead', query: { id: item.id } })
      break
    case 'album':
      router.push({ name: 'ViewAlbum', query: { id: item.id } })
      break
  }
}

const handleSizeChange = (val: number): void => {
  pageSize.value = val
  fetchResults()
}

const handleCurrentChange = (val: number): void => {
  currentPage.value = val
  fetchResults()
}

const fetchResults = async (): Promise<void> => {
  loading.value = true
  searchQuery.value = route.query.q?.toString() || ''

  // if (!searchQuery.value) {
  //   loading.value = false
  //   return
  // }

  try {
    const promises = []

    if (activeTab.value === 'all' || activeTab.value === 'articles') {
      promises.push(
        articlesService
          .getList({
            title: searchQuery.value || '',
            page: currentPage.value,
            pageSize: activeTab.value === 'all' ? 99 : pageSize.value
          } as ArticlePageRequest)
          .then((res) => {
            if (res.code === 200) {
              articlesPage.value.rows = res.data.rows
              articlesPage.value.total = res.data.total
              currentItems.value = articlesPage.value.total
            }
          })
      )
    }

    if (activeTab.value === 'all' || activeTab.value === 'videos') {
      promises.push(
        videosService
          .getList({
            title: searchQuery.value || '',
            page: currentPage.value,
            pageSize: activeTab.value === 'all' ? 99 : pageSize.value
          } as PageRequest)
          .then((res) => {
            if (res.code === 200) {
              videosPage.value.rows = res.data.rows
              videosPage.value.total = res.data.total
              currentItems.value = videosPage.value.total
            }
          })
      )
    }

    if (activeTab.value === 'all' || activeTab.value === 'notes') {
      promises.push(
        notesService
          .getList({
            content: searchQuery.value || '',
            page: currentPage.value,
            pageSize: activeTab.value === 'all' ? 99 : pageSize.value
          } as NoteQuery)
          .then((res) => {
            if (res.code === 200) {
              notesPage.value.rows = res.data.rows
              notesPage.value.total = res.data.total
              currentItems.value = notesPage.value.total
            }
          })
      )
    }

    if (activeTab.value === 'all' || activeTab.value === 'albums') {
      promises.push(
        albumsService
          .getList({
            name: searchQuery.value || '',
            page: currentPage.value,
            pageSize: activeTab.value === 'all' ? 99 : pageSize.value
          } as PageRequest)
          .then((res) => {
            if (res.code === 200) {
              albumsPage.value.rows = res.data.rows
              albumsPage.value.total = res.data.total
              currentItems.value = albumsPage.value.total
            }
          })
      )
    }

    await Promise.all(promises)

    totalItems.value =
      articlesPage.value.total +
      videosPage.value.total +
      notesPage.value.total +
      albumsPage.value.total
  } catch (error) {
    console.error('Error fetching search results:', error)
    ElMessage.error('搜索失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 更新底部指示器位置
const updateTabIndicator = () => {
  if (!tabIndicator.value || tabItems.value.length === 0) return

  // 找到当前激活的标签元素
  const activeIndex = tabs.value.findIndex(
    (tab) => tab.name === activeTab.value
  )
  if (activeIndex === -1) return

  const activeTabElement = tabItems.value[activeIndex]
  if (!activeTabElement) return

  // 获取当前指示器的位置信息
  const currentLeft = tabIndicator.value.style.left
    ? parseFloat(tabIndicator.value.style.left)
    : null

  // 设置指示器位置和宽度
  const width = activeTabElement.offsetWidth
  const left = activeTabElement.offsetLeft

  // 如果是初始设置（没有当前位置），直接设置位置并隐藏过渡动画
  if (currentLeft === null) {
    tabIndicator.value.style.transition = 'none'
    tabIndicator.value.style.width = `${width}px`
    tabIndicator.value.style.left = `${left}px`

    // 强制重绘，然后恢复过渡效果
    void tabIndicator.value.offsetWidth
    tabIndicator.value.style.transition =
      'all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1)'
    return
  }

  // 添加轻微的缩放动画效果
  tabIndicator.value.style.transform = 'scaleX(0.8)'

  // 使用setTimeout确保先应用缩放，然后再移动位置
  setTimeout(() => {
    tabIndicator.value!.style.width = `${width}px`
    tabIndicator.value!.style.left = `${left}px`

    // 恢复正常大小
    setTimeout(() => {
      tabIndicator.value!.style.transform = 'scaleX(1)'
    }, 150)
  }, 50)
}

// Lifecycle
onMounted(() => {
  fetchResults()

  // 确保DOM渲染完成后初始化指示器位置
  nextTick(() => {
    updateTabIndicator()
  })
})

// 监听标签变化
watch(
  () => activeTab.value,
  () => {
    nextTick(() => {
      updateTabIndicator()
    })
  }
)

// 监听搜索参数变化
watch(
  () => route.query.q,
  (newVal) => {
    if (newVal !== searchQuery.value) {
      searchQuery.value = newVal?.toString() || ''
      currentPage.value = 1
      fetchResults()

      // 更新指示器位置
      nextTick(() => {
        updateTabIndicator()
      })
    }
  }
)

// 处理搜索历史点击
const handleHistoryClick = (keyword: string) => {
  searchQuery.value = keyword
  currentPage.value = 1
  fetchResults()
}
</script>

<style scoped>
.background-wrapper {
  width: 100%;
  padding: 20px 0;
  background-color: #f6f7f8;
}

.search-results-container {
  max-width: 1200px;
  min-height: calc(100vh - 111px);
  margin: 0 auto;
  padding: 0 20px;
}

.search-header {
  min-height: 10%;
  margin-bottom: 20px;
}

.search-header h1 {
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 22px;
  color: #18191c;
}

.filter-container {
  margin-bottom: 20px;
}

.custom-tabs {
  margin-bottom: 20px;
  position: relative;
  overflow: hidden;
}

.tabs-list {
  display: flex;
  position: relative;
  border-bottom: 1px solid #e5e9ef;
  padding-bottom: 5px;
}

.tab-item {
  padding: 8px 20px;
  cursor: pointer;
  font-size: 16px;
  color: #505050;
  position: relative;
  margin-right: 10px;
  z-index: 1;
}

.tab-item:hover {
  color: #00a1d6;
}

.tab-item.active {
  color: #00a1d6;
  font-weight: 500;
}

.tab-item.active::after {
  display: none; /* 移除原来的下划线，使用动画指示器替代 */
}

.tab-count {
  margin-left: 5px;
  color: #00a1d6;
  font-size: 16px;
}

.tab-indicator {
  position: absolute;
  bottom: -1px;
  height: 3px;
  background-color: #00a1d6;
  transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
  border-radius: 3px 3px 0 0;
  z-index: 1;
  transform-origin: center bottom;
}

.filter-options {
  display: flex;
  align-items: center;
  padding: 5px 0;
  margin-bottom: 10px;
}

.filter-item {
  padding: 0 15px;
  cursor: pointer;
  font-size: 14px;
  color: #505050;
  position: relative;
}

.filter-item:not(:first-child)::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 1px;
  height: 14px;
  background-color: #e5e9ef;
}

.filter-item:hover {
  color: #00a1d6;
}

.filter-item.active {
  color: #00a1d6;
  font-weight: 500;
}

.more-options {
  margin-left: auto;
  padding: 0 15px;
  color: #505050;
  cursor: pointer;
  display: flex;
  align-items: center;
  font-size: 14px;
}

.more-options:hover {
  color: #00a1d6;
}

.more-options i {
  margin-left: 5px;
}

.loading-animation {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.loading-animation img {
  width: 100px;
  height: 100px;
}

.results-container {
  display: flex;
  min-height: 65vh;
  flex-direction: column;
  gap: 30px;
}

.result-section {
  margin-bottom: 30px;
}

.result-section h2 {
  margin-bottom: 15px;
  font-size: 18px;
  color: #18191c;
  padding-bottom: 8px;
  border-bottom: 1px solid #e5e9ef;
}

.result-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
}

.result-item {
  transition: transform 0.3s;
}

.result-item:hover {
  transform: translateY(-5px);
}

.result-card {
  height: 100%;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  background-color: white;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  transition: box-shadow 0.3s;
}

.result-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.result-image {
  position: relative;
  height: 160px;
  overflow: hidden;
}

.result-image .el-image {
  width: 100%;
  height: 100%;
}

.mask {
  width: 100%;
  height: 20%;
  position: absolute;
  left: 0;
  bottom: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;

  background: linear-gradient(to top, rgba(0, 0, 0, 0.9), rgba(0, 0, 0, 0));
}

.video-duration {
  right: 5px;
  bottom: 5px;
  color: white;
  padding: 2px 5px;
  border-radius: 4px;
  font-size: 12px;
}

.video-stats {
  left: 5px;
  bottom: 5px;
  display: flex;
  gap: 10px;
}

.video-views,
.video-comments {
  color: white;
  padding: 2px 5px;
  border-radius: 4px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 3px;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f5f7fa;
}

.image-placeholder svg {
  width: 40px;
  height: 40px;
  fill: #909399;
}

.result-info {
  padding: 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.result-title {
  margin: 0 0 8px;
  font-size: 15px;
  color: #18191c;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
}

.result-desc {
  color: #61666d;
  font-size: 13px;
  line-height: 1.5;
  margin-bottom: 10px;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
}

.result-meta {
  display: flex;
  justify-content: space-between;
  color: #9499a0;
  font-size: 12px;
  margin-top: auto;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.author-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  overflow: hidden;
}

.author-name {
  font-size: 12px;
  color: #61666d;
}

.publish-time {
  font-size: 12px;
  color: #9499a0;
}

.stats-info {
  display: flex;
  gap: 10px;
}

.result-meta span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.pagination-container {
  min-height: 10%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px 0;
}

@media (max-width: 768px) {
  .result-list {
    grid-template-columns: 1fr;
  }

  .search-results-container {
    padding: 0 10px;
  }

  .search-header h1 {
    font-size: 18px;
  }

  .filter-options {
    flex-wrap: wrap;
  }
}
</style>
