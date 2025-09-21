<template>
  <div class="comment-toolbar">
    <span>评论 ({{ formatNumber(commentPage.total) }})</span>
    <div class="comment-toolbar-hot">
      <div :class="{ 'hot-button': true, active: hot }" @click="hot = true">
        最热
      </div>
      <el-divider
        direction="vertical"
        style="
          background-color: var(--text-sub-color);
          border-color: var(--text-sub-color);
        " />
      <div :class="{ 'hot-button': true, active: !hot }" @click="hot = false">
        最新
      </div>
    </div>
  </div>
  <slot></slot>
  <el-scrollbar
    :height="commentPage?.rows?.length > 0 ? height : ''"
    ref="scrollbarRef"
    v-if="needScroll">
    <CommentItem
      v-for="(comment, index) in commentPage.rows"
      :key="comment.id"
      :comment="comment"
      :likedCommentIdList="likedCommentIdList"
      :likedReplyIdList="likedReplyIdList"
      :active-comment-id="activeCommentId"
      @to-input-box="toReplyBox"
      @show-input-box="setActiveComment"
      @liked="clickLikes"
      @reply="handleReply"
      @current-change="handleCurrentChange" />
    <div v-if="noMore" class="no-more">没有更多评论了哦！！！</div>
    <InfiniteScroll :root="root" :onLoadMore="getMoreComments" />
  </el-scrollbar>
  <div v-else>
    <CommentItem
      v-for="(comment, index) in commentPage.rows"
      :key="comment.id"
      :comment="comment"
      :likedCommentIdList="likedCommentIdList"
      :likedReplyIdList="likedReplyIdList"
      :active-comment-id="activeCommentId"
      @to-input-box="toReplyBox"
      @show-input-box="setActiveComment"
      @liked="clickLikes"
      @reply="handleReply"
      @current-change="handleCurrentChange" />
    <div v-if="noMore" class="no-more">没有更多评论了哦！！！</div>
    <InfiniteScroll :root="root" :onLoadMore="getMoreComments" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import CommentItem from './Comment.vue'
import { Comment, Page, Reply } from '@/types'
import commentsService, {
  CommentPageRequest,
  ReplyRequest,
  ReplyPageRequest
} from '@/api/comments'
import likesService, { LikedObject, Theme } from '@/api/likes'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import InfiniteScroll from '../InfiniteScroll.vue'
import { formatNumber } from '@/utils'
import eventBus from '@/utils/eventBus'

const props = defineProps({
  themeId: { type: Number, required: true },
  height: { type: Number, required: false, default: 350 },
  contentId: { type: Number, required: false },
  pageSize: { type: Number, required: false, default: 5 },
  needScroll: { type: Boolean, required: false, default: false }
})
const hot = ref(true)
const commentPage = ref<Page<Comment>>({ total: 0, rows: [] })
const auth = useAuthStore()
const scrollbarRef = ref()
const activeCommentId = ref(null)
const likedCommentIdList = ref<number[]>([])
const likedReplyIdList = ref<number[]>([])
const page = ref(1)
const noMore = computed(() => {
  return (
    commentPage.value.total === 0 ||
    commentPage.value.total <= props.pageSize * page.value
  )
})

const root = ref<HTMLElement>()

watch(
  () => hot.value,
  async () => {
    const res = await commentsService.getList({
      themeId: props.themeId,
      page: 1,
      pageSize: props.pageSize,
      contentId: props.contentId,
      hot: hot.value
    })
    if (res.code === 200) {
      commentPage.value = res.data
    } else {
      ElMessage.error('获取评论列表失败')
    }
  }
)

onMounted(async () => {
  if (props.needScroll) {
    root.value = scrollbarRef.value.$el
  }
  await getCommentList({
    themeId: props.themeId,
    page: 1,
    pageSize: props.pageSize,
    contentId: props.contentId,
    hot: hot.value
  })
  if (auth.user?.id == null) {
    return
  }
  await getLikedIdList({ theme: 'comments', userId: auth.user?.id })
  await getLikedIdList({ theme: 'replies', userId: auth.user?.id })
})

const handleCurrentChange = (
  page: number,
  pageSize: number,
  commentId: number
) => {
  getReplyList({
    commentId,
    page,
    pageSize
  })
}

const getReplyList = async (params: ReplyPageRequest) => {
  const res = await commentsService.getRepliesList(params)
  if (res.code === 200) {
    for (const comment of commentPage.value.rows) {
      if (comment.id === params.commentId) {
        comment.replyCount = res.data?.total
        comment.replies = res.data?.rows
        break
      }
    }
  }
}

const getMoreComments = async () => {
  if (noMore.value) {
    return
  }

  page.value++
  await getCommentList({
    themeId: props.themeId,
    contentId: props.contentId,
    page: page.value,
    pageSize: props.pageSize
  })
}

const getCommentList = async (params: CommentPageRequest) => {
  const res = await commentsService.getList(params)
  if (res.code === 200) {
    commentPage.value.rows = [...commentPage.value.rows, ...res.data.rows]
    commentPage.value.total = res.data.total
  } else {
    ElMessage.error('获取评论失败')
  }
}

const getLikedIdList = async (params: { theme: Theme; userId: number }) => {
  if (params.theme === 'comments') {
    const res = await likesService.getList(params)
    if (res.code === 200) {
      likedCommentIdList.value = res.data
    } else {
      ElMessage.error('获取点赞信息失败')
    }
  } else if (params.theme === 'replies') {
    const res = await likesService.getList(params)
    if (res.code === 200) {
      likedReplyIdList.value = res.data
    } else {
      ElMessage.error('获取点赞信息失败')
    }
  }
}

const toReplyBox = (height: number) => {
  if (scrollbarRef.value) {
    scrollbarRef.value.scrollTo({ top: height, behavior: 'smooth' })
  }
}

const setActiveComment = (val: number) => {
  activeCommentId.value = val
}

const clickLikes = async (conntentId: number, theme: Theme) => {
  if (auth.user?.id == null) {
    ElMessage({
      message: '请先登录',
      type: 'warning',
      grouping: true
    })
    return
  }
  const params: LikedObject = {
    theme,
    userId: auth.user?.id,
    contentId: conntentId
  }
  // 发送点赞请求到服务端
  try {
    const res = await likesService.clickLikes(params)
    if (res.code !== 200) {
      ElMessage.error('遇到错误，请稍后再试')
      return
    }
  } catch (e) {}

  if (theme === 'replies') {
    // 查找对应的回复并更新点赞数量
    let replyId: number
    for (const comment of commentPage.value.rows) {
      for (const reply of comment.replies) {
        if (reply.id === conntentId) {
          replyId = reply.id
          if (likedReplyIdList.value.includes(conntentId)) {
            likedReplyIdList.value = likedReplyIdList.value.filter(
              (id) => id !== conntentId
            )
            reply.likes-- // 取消点赞，点赞数量减1
          } else {
            likedReplyIdList.value.push(conntentId)
            reply.likes++ // 点赞，点赞数量加1
          }
          // 找到目标回复后，跳出内层和外层循环
          break
        }
      }
      if (replyId) {
        break
      }
    }
  } else if (theme === 'comments') {
    // 查找对应的评论并更新点赞数量
    for (const comment of commentPage.value.rows) {
      if (comment.id === conntentId) {
        if (likedCommentIdList.value.includes(conntentId)) {
          likedCommentIdList.value = likedCommentIdList.value.filter(
            (id) => id !== conntentId
          )
          comment.likes-- // 取消点赞，点赞数量减1
        } else {
          likedCommentIdList.value.push(conntentId)
          comment.likes++ // 点赞，点赞数量加1
        }
        break
      }
    }
  }
}

const handleReply = async (val: ReplyRequest, replyNickname: string) => {
  val.userId = auth.user?.id
  const res = await commentsService.addReply(val)
  if (res.code === 200) {
    // 添加回复成功，更新评论列表
    console.log(commentPage.value.rows)
    const comment = commentPage.value.rows.find((c) => c.id === val.commentId)
    console.log(comment)
    if (comment) {
      const reply: Reply = {
        ...val,
        id: res.data,
        likes: 0,
        replyNickname,
        nickname: auth.user.nickname,
        avatar: auth.user.avatar,
        createdTime: new Date().toLocaleString()
      }
      comment.replies.unshift(reply)
      comment.replyCount++
      console.log('当前评论的回复', comment.replies)
    }
  } else {
    ElMessage.error('回复失败')
  }
  eventBus.emit('publishCompleted')
}

const updateCommentList = async (comment: Comment) => {
  commentPage.value.rows.unshift(comment)
  commentPage.value.total++
  console.log('当前评论', commentPage.value.rows)
}

defineExpose({
  updateCommentList
})
</script>
<style scoped lang="scss">
.comment-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
  font-size: 16px;
  margin-bottom: 15px;
  color: var(--text-main-color);
  user-select: none;
  .comment-toolbar-hot {
    display: flex;
    align-items: center;
    font-weight: normal;
    font-size: 14px;
    .hot-button {
      cursor: pointer;
    }
    .hot-button:hover {
      color: var(--text-hover-color);
    }
    .hot-button.active {
      color: var(--text-active-color);
    }
  }
}
.no-more {
  padding-top: 20px;
  text-align: center;
  font-size: var(--text-size-sub);
  color: var(--text-sub-black-color);
}
</style>
