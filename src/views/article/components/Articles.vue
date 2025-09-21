<template>
  <div class="classification">
    <Classification
      :categories="categories"
      @selected="handleSelected"
      :active="active" />
  </div>
  <el-skeleton
    animated
    :rows="4"
    :loading="loading"
    :throttle="100"
    :count="pageSize">
    <template #template>
      <div class="article-container">
        <el-container>
          <el-header class="article-header">
            <!-- 头像的骨架屏 -->
            <el-skeleton-item variant="circle" class="avatar">
            </el-skeleton-item>
            <!-- 作者的骨架屏 -->
            <el-skeleton-item
              variant="text"
              class="author"
              style="width: 100px; padding-top: 5%"></el-skeleton-item>
          </el-header>
          <el-main style="padding: 0">
            <!-- 标题的骨架屏 -->
            <el-skeleton-item
              variant="h1"
              style="margin: 10px 0"></el-skeleton-item>
            <!-- 描述的骨架屏 -->
            <el-skeleton-item variant="p"></el-skeleton-item>
            <el-skeleton-item variant="p"></el-skeleton-item>
          </el-main>
          <el-footer style="height: fit-content; padding: 0; margin-top: 12px">
            <el-skeleton-item
              variant="text"
              style="width: 80%"></el-skeleton-item>
          </el-footer>
        </el-container>
        <!-- 文章图片的骨架屏 -->
        <el-skeleton-item
          variant="image"
          class="article-image"
          style="margin-left: 2%">
        </el-skeleton-item>
      </div>
    </template>
    <template #default>
      <!-- 渲染文章列表 -->
      <ArticleItem
        v-for="(articleItem, index) in articleList"
        :key="articleItem.id"
        :article="articleItem"
        :loading="loading"
        @viewClick="readArticle" />
      <div v-if="noMore" class="footer">
        <div><SleepCat /></div>
        <div class="no-more">已经没有咯，歇一会吧</div>
      </div>
      <InfiniteScroll v-else :onLoadMore="getMoreArticles" />
    </template>
  </el-skeleton>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import ArticleItem from './ArticleItem.vue'
import { Article, Category } from '@/types'
import Classification from '@/components/Classification.vue'
import articlesService, { ArticlePageRequest } from '@/api/articles'
import categoriesService, { CategoryPageRequest } from '@/api/categories'
import InfiniteScroll from '@/components/InfiniteScroll.vue'
import SleepCat from '@/components/SleepCat.vue'
import router from '@/router'
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import { ElMessage, ElMessageBox } from 'element-plus'

const articleList = ref<Article[]>([])
const categories = ref<Category[]>([])
const categoryId = ref(null)
const loading = ref(true)
const isLoadingMore = ref(false)
const page = ref(1)
const pageSize = ref(5)
const noMore = ref(false)
const active = ref(0)
const auth = useAuthStore()
const app = useAppStore()

const readArticle = async (val: Article) => {
  if (auth.user?.id !== val.userId && val.locked) {
    await ElMessageBox.confirm(
      '文章已锁定！您不是该文章的发布者，无法查看该文章！',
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
  const route = router.resolve({ name: 'ArticleRead', query: { id: val.id } })
  window.open(route.href, '_blank')
}

const handleSelected = (val: number) => {
  if (val === categoryId.value) return
  noMore.value = false
  loading.value = true
  categoryId.value = val
  if (!val) {
    page.value = 1
    articleList.value = []
    getArticles()
    return
  }
  const params = {
    userId: 1,
    categoryId: val,
    page: page.value,
    pageSize: pageSize.value
  } as ArticlePageRequest
  page.value = 1
  articleList.value = []
  getArticles(params)
}

/**
 * 获取分类列表
 */
async function getCategories(params: CategoryPageRequest) {
  const categoriesRes = await categoriesService.getList(params)
  categories.value = categoriesRes.data
}

const getMoreArticles = async () => {
  isLoadingMore.value = true
  page.value++
  await getArticles({
    userId: 1,
    categoryId: categoryId.value,
    page: page.value,
    pageSize: pageSize.value
  })
  isLoadingMore.value = false
}

/**
 * 获取文章列表
 */
async function getArticles(params: ArticlePageRequest = null) {
  if (isLoadingMore.value) return
  isLoadingMore.value = true

  const articlesRes = await articlesService.getList(params)

  const newArticles = articlesRes.data.rows
  if (newArticles.length < pageSize.value) {
    noMore.value = true
  }

  // 对新获取的文章进行排序，置顶文章优先显示
  const sortedArticles = sortArticles(newArticles)

  for (const element of sortedArticles) {
    articleList.value.push(element)
  }

  loading.value = false
  isLoadingMore.value = false
  page.value++
}

/**
 * 排序文章：置顶的排在前面，同为置顶的按更新时间倒序排列
 */
function sortArticles(articles: Article[]) {
  return [...articles].sort((a, b) => {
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

onMounted(() => {
  const categoryId = Number(router.currentRoute.value.query.categoryId)
  getCategories({ userId: 1, themeId: 1 })

  if (categoryId) {
    active.value = categoryId

    getArticles({
      categoryId,
      page: page.value,
      pageSize: pageSize.value
    })
    return
  }
  getArticles()
})
</script>

<style scoped>
.article-container {
  display: flex;
  height: fit-content;
  margin: 20px 0;
  padding: 20px;
  border: 1px solid var(--border-color);
  background-color: var(--bg-sub-color);
  border-radius: var(--border-radius);
}

.article-header {
  height: fit-content;
  padding: 0;
  display: flex;
  align-items: center;
}

.avatar {
  width: 50px;
  height: 50px;
  margin: 0 !important;
}

.author {
  font-size: var(--text-size-author);
  color: var(--text-user-color);
  margin-left: 10px;
  font-weight: bold;
}

.article-image {
  width: 200px;
  height: 150px;
  padding-left: 10px;
}

.classification {
  margin-left: -10px;
  margin-right: 10px;
}

.footer {
  margin-top: 100px;
}

.no-more {
  text-align: center;
  margin: 50px 0;
  color: var(--text-sub-color);
  font-size: 14px;
}

.right {
  flex: 2;
  padding: 0 10px;
}

.right_item {
  height: 420px;
  background-color: #f5f5f5;
  border-radius: 10px;
  padding: 10px;
}
@media (max-width: 1000px) {
  .content {
    width: 100%;
  }

  .right {
    display: none;
  }
}
</style>
