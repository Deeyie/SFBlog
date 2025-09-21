<template>
  <div class="comment-container">
    <div class="comment">
      <el-avatar
        class="avatar"
        :size="40"
        :src="comment.avatar"
        fit="fill"
        alt="头像">
        <template #error>
          <img src="/image/default.png" alt="无法加载" />
        </template>
      </el-avatar>
      <div class="comment-body">
        <div class="comment-header">
          <span class="username">{{ comment.nickname }}</span>
        </div>
        <div class="comment-content" v-html="comment.content"></div>
        <div class="comment-footer">
          <span>{{ formattedTime(comment.createdTime) }}</span>
          <span
            @click="handleLike(comment.id, 'comments')"
            :style="{
              color: likedCommentIdList.includes(comment.id) ? '#00aeec' : ''
            }">
            <svg
              class="icon"
              aria-hidden="true"
              :style="{
                fill: likedCommentIdList.includes(comment.id) ? '#00aeec' : ''
              }">
              <use xlink:href="#icon-praise"></use>
            </svg>
            {{ comment.likes }}
          </span>
          <span
            @click="
              showReply(
                comment.nickname,
                comment.userId,
                comment.id,
                'comments'
              )
            "
            >回复</span
          >
        </div>
      </div>
    </div>
    <div class="replies">
      <div
        class="reply"
        v-show="showReplies"
        v-for="reply in comment.replies"
        :key="reply.id">
        <el-avatar
          class="reply-avatar"
          :size="24"
          :src="reply.avatar"
          fit="fill"
          alt="头像">
          <template #error>
            <img src="/image/default.png" alt="无法加载" />
          </template>
        </el-avatar>
        <div class="reply-body">
          <div class="reply-main">
            <a>{{ reply.nickname }}</a>
            <span v-if="reply.parentReplyId">
              回复
              <a class="reply-at">@{{ reply.replyNickname }}</a>
              :
            </span>
            <span v-html="reply.content"></span>
          </div>
          <div class="reply-footer">
            <span>{{ formattedTime(reply.createdTime) }}</span>
            <span
              @click="handleLike(reply.id, 'replies')"
              :style="{
                color: likedReplyIdList.includes(reply.id) ? '#00aeec' : ''
              }">
              <svg
                class="icon"
                aria-hidden="true"
                :style="{
                  fill: likedReplyIdList.includes(reply.id) ? '#00aeec' : ''
                }">
                <use xlink:href="#icon-praise"></use>
              </svg>
              {{ reply.likes }}</span
            >
            <span
              @click="
                showReply(reply.nickname, reply.userId, reply.id, 'replies')
              "
              >回复</span
            >
          </div>
        </div>
      </div>
      <div v-if="comment.replyCount > 0" class="view-more">
        <div v-if="showReplies" class="pagination">
          <el-pagination
            v-model:current-page="currentPage"
            :page-size="pageSize"
            size="small"
            layout="total, prev, pager, next"
            :total="comment.replyCount"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange" />
          <button @click="toggleReplies">收起</button>
        </div>
        <div v-else>
          <span>共{{ comment.replyCount }}条回复，</span>
          <button @click="toggleReplies">点击查看</button>
        </div>
      </div>
    </div>
    <div ref="commentInputRef" class="reply-container">
      <CommentInput
        v-if="showReplyBox && isActive"
        @publish-content="handleReply"
        :placeholder="placeholder" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, PropType, computed } from 'vue'
import CommentInput from './CommentInput.vue'
import { Comment, Reply } from '@/types'
import { formattedTime } from '@/utils'
import { Theme } from '@/api/likes'
import { ReplyRequest } from '@/api/comments'
import vClickOutside from '@/utils/vClickOutside'
import { useAuthStore } from '@/stores/auth'

const props = defineProps({
  comment: {
    type: Object as PropType<Comment>,
    required: true
  },
  activeCommentId: {
    type: Number,
    default: 0
  },
  likedCommentIdList: {
    type: Array as PropType<number[]>,
    default: () => [],
    required: true
  },
  likedReplyIdList: {
    type: Array as PropType<number[]>,
    default: () => [],
    required: true
  },
  pageSize: {
    type: Number,
    default: 4
  }
})

const emit = defineEmits<{
  (e: 'liked', contentId: number, theme: Theme): void
  (e: 'reply', val: ReplyRequest, replyNickname: string): void
  (e: 'showInputBox', val: number): void
  (e: 'toInputBox', val: number): void
  (e: 'moreReplies'): void
  (e: 'sizeChange', val: number): void
  (e: 'currentChange', page: number, pageSize: number, commentId: number): void
}>()

const currentPage = ref(1)

const commentInputRef = ref<HTMLDivElement | null>(null)
const showReplies = ref(false)
const showReplyBox = ref(false)
const placeholder = ref('')

const isActive = computed(() => {
  return props.comment.id === props.activeCommentId
})
let currentReplyId = null
let currentReplyUserId = 0

let parentReplyId = null
let replyNickname = ''
const handleSizeChange = (val: number) => {
  emit('sizeChange', val)
}
const handleCurrentChange = (val: number) => {
  if (!useAuthStore().loginState) currentPage.value = 1
  emit('currentChange', val, props.pageSize, props.comment.id)
}

function getInputPosition() {
  if (commentInputRef.value) {
    // 获取输入框相对于整个文档的位置
    const rect = commentInputRef.value.getBoundingClientRect()
    // 获取评论区容器的位置
    const commentArea = commentInputRef.value.closest('.el-scrollbar__view')
    if (!commentArea) return null
    const commentAreaRect = commentArea.getBoundingClientRect()
    // 返回输入框相对于评论区顶部的位置
    return rect.top - commentAreaRect.top
  }
  return null
}

function showReply(
  username: string,
  userId: number,
  contentId: number,
  theme: Theme
) {
  emit('showInputBox', props.comment.id)
  if (!isActive.value) currentReplyId = null

  currentReplyUserId = userId
  if (currentReplyId === contentId) {
    showReplyBox.value = !showReplyBox.value
    if (showReplyBox.value) {
      const position = getInputPosition()
      emit('toInputBox', position)
    }
    return
  }
  currentReplyId = contentId
  placeholder.value = `回复@${username}：`
  replyNickname = username
  if (theme === 'replies') {
    parentReplyId = contentId
  } else {
    parentReplyId = null
  }

  showReplyBox.value = true

  const position = getInputPosition()
  emit('toInputBox', position)
}

const handleLike = (contentId: number, theme: Theme) => {
  emit('liked', contentId, theme)
}

const handleReply = (val: string) => {
  const reply = {} as ReplyRequest
  reply.content = val
  if (parentReplyId !== null) {
    reply.parentReplyId = parentReplyId
  }
  reply.commentId = props.comment.id
  showReplies.value = true
  emit('reply', reply, replyNickname)
}

// 切换回复列表
const toggleReplies = () => {
  showReplies.value = !showReplies.value
}
</script>

<style scoped>
.comment-container {
  margin-bottom: 20px;
  width: 100%;
  position: relative;
}

.comment-container::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50px; /* 调整边框线的起始位置 */
  width: calc(100% - 100px); /* 调整边框线的长度 */
  height: 1px;
  background-color: var(--bg-gray-color);
  top: 103%;
}

.comment {
  display: flex;
  position: relative;
  width: calc(100% - 70px);
  height: fit-content;
  padding: 15px 0 0 70px;
}

.avatar {
  position: absolute;
  left: 15px;
}

.comment-body {
  width: 100%;
  padding: 0 10px 0 0;
}

.comment-header {
  display: flex;
  align-items: center;
  margin-bottom: 4px;
}

.username {
  font-size: var(--text-size-sub);
  color: var(--text-user-color);
}

.comment-content {
  font-size: var(--text-size-main);
  color: var(--text-main-color);
  margin: 0;
  height: fit-content;
}

.comment-footer {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  font-size: var(--text-size-sub);
  color: var(--text-sub-color);
  height: 24px;
  user-select: none;
}

.comment-footer span {
  display: flex;
  align-items: center;
}

.comment-footer svg {
  width: 15px;
  height: 15px;
  margin-right: 3px;
  fill: var(--text-sub-color);
}

.comment-footer :not(:first-child) {
  margin-left: 15px;
  cursor: pointer;
}

.comment-footer :not(:first-child):hover {
  color: var(--text-hover-color);
}

.comment-footer :not(:first-child):hover svg {
  fill: var(--text-hover-color);
}

.replies {
  width: calc(100% - 70px);
  margin-left: 70px;
}

.reply {
  display: flex;
  position: relative;
  width: calc(100% - 70px);
  padding: 8px 0 8px 34px;
}

.reply-body {
  padding: 0 10px 0 0;
}

.reply-avatar {
  position: absolute;
  left: 0;
}

.reply-main {
  display: inline-block;
  align-items: center;
}

.reply-main > a {
  font-size: var(--text-size-sub);
  width: fit-content;
  color: var(--text-sub-color);
  cursor: pointer;
  margin-right: 5px;
}

.reply-main .reply-at {
  color: var(--text-highlight-color);
  cursor: pointer;
  margin-left: 5px;
}

.reply-main > span {
  font-size: var(--text-size-main);
  color: var(--text-main-color);
  margin: 0;
  height: 24px;
}

.reply-footer {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  font-size: var(--text-size-sub);
  color: var(--text-sub-color);
  line-height: 24px;
  user-select: none;
}

.reply-footer span {
  display: flex;
  align-items: center;
}

.reply-footer svg {
  width: 15px;
  height: 15px;
  fill: var(--text-sub-color);
  margin-right: 2px;
}

.reply-footer :not(:first-child) {
  margin-left: 15px;
  cursor: pointer;
}

.reply-footer :not(:first-child):hover {
  color: var(--text-hover-color);
}

.reply-footer :not(:first-child):hover svg {
  fill: var(--text-hover-color);
}

.view-more {
  font-size: var(--text-size-sub);
  color: var(--text-sub-color);
  margin-bottom: 10px;
}

.view-more > button {
  color: var(--text-main-color);
}

.view-more > button:hover {
  color: var(--text-hover-color);
}

.view-more > div > button:hover {
  color: var(--text-hover-color);
}

.pagination {
  display: flex;
  justify-content: flex-start;
}
</style>
