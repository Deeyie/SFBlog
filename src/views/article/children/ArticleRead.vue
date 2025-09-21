<template>
  <div class="article-container" v-loading="loading">
    <div class="article-body" v-if="article">
      <ReadArticle :article="article" />
    </div>
    <div class="article-container" v-else>文章不存在</div>

    <CommentInput @publish-content="handleReply" />
    <CommentTree
      v-if="article"
      ref="commentTreeRef"
      :themeId="1"
      :contentId="article?.id"
      :pageSize="5" />
  </div>
</template>

<script lang="ts" setup>
import ReadArticle from '@/views/article/components/ReadArticle.vue'
import { onMounted, ref } from 'vue'
import articlesService from '@/api/articles'
import { Article } from '@/types'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import commentsService, { CommentRequest, Theme } from '@/api/comments'
import { useAuthStore } from '@/stores/auth'
import CommentInput from '@/components/comments/CommentInput.vue'
import CommentTree from '@/components/comments/CommentTree.vue'
import { useCompRef } from '@/utils'
import eventBus from '@/utils/eventBus'

const article = ref<Article>(undefined)
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const commentTreeRef = useCompRef(CommentTree)
const loading = ref(true)

const handleReply = async (val: string) => {
  const params: CommentRequest = {
    theme: Theme.article,
    content: val,
    userId: auth.user?.id,
    contentId: article?.value.id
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

onMounted(async () => {
  const id = Number(route.query.id)
  if (!id) {
    router.push('/404')
    return
  }
  try {
    const res = await articlesService.getDetail(id)
    if (auth.user?.id !== res.data.userId && res.data.locked) {
      router.push({ name: 'Inhibit' })
      return
    }
    if (res.code === 200) {
      article.value = res.data
      loading.value = false
    } else {
      ElMessage.error(res.message)
      router.push('/404')
    }
  } catch (error) {
    ElMessage.error('获取文章详情失败')
    router.push('/404')
  }
})
</script>

<style scoped lang="scss">
.article-container {
  width: 80%;
  min-height: 80vh;
  margin: 10px auto;
  background-color: #fff;
  padding: 20px;
  position: relative;
}
</style>
