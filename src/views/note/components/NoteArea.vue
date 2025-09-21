<template>
  <div class="note-box">
    <CommentInput
      @publish-content="handlePublish"
      :allowSendPictures="true"
      :fold="false"
      :maxlength="500"
      :minlength="10"
      placeholder="来说点什么呢？">
      <template #attachments>
        <div class="note-tag-input">
          <el-tag
            class="note-tag"
            v-for="tag in checkedTagsList"
            :key="tag.id"
            round
            closable
            :disable-transitions="false"
            @close="handleClose(tag.name)"
            :type="
              checkedTagsList.some((t) => t.name === tag.name)
                ? 'success'
                : 'primary'
            ">
            <SvgIcon
              icon="icon-number-sign"
              size="12px"
              style="margin-right: 5px" />
            {{ tag.name }}
          </el-tag>
        </div>
      </template>
      <template #tools>
        <el-popover
          placement="bottom"
          width="300"
          trigger="click"
          v-model:visible="showTagPopover">
          <template #reference>
            <button
              class="button"
              @click="tagsList.length > 0 ? '' : getTags()">
              <SvgIcon icon="icon-number-sign" size="16px" />
            </button>
          </template>
          <el-input-tag
            v-model="newTagInput"
            :max="6"
            placeholder="输入最多6个新话题"
            tag-type="success"
            @add-tag="addNewTag"
            @remove-tag="removeTag" />
          <div class="tag-list">
            <el-tag
              v-for="tag in tagsList"
              :key="tag.id"
              :closable="false"
              @click="selectTag(tag)"
              style="margin: 5px"
              :type="
                checkedTagsList.some((t) => t.name === tag.name)
                  ? 'success'
                  : 'primary'
              ">
              {{ tag.name }}
            </el-tag>
          </div>
        </el-popover>
      </template>
    </CommentInput>
  </div>

  <!-- 导航话题 -->
  <div class="nav-tabs" ref="tabsRef">
    <div
      class="tab"
      :class="{ active: activeTabIndex === 0 }"
      @click="handleTabClick(0)">
      全部
    </div>
    <div
      class="tab"
      :class="{ active: activeTabIndex === 1 }"
      @click="handleTabClick(1)">
      好友互动
    </div>
    <div
      class="tab-indicator"
      ref="indicatorRef"
      :style="{
        left: indicatorLeft + 'px',
        width: tabWidth + 'px',
        transition: isTransitionEnabled ? 'all 0.3s ease' : 'none'
      }"></div>
  </div>

  <!-- 内容流 -->
  <div class="content-feed">
    <div v-for="(note, index) in notesList" :key="index" class="note-item">
      <!-- 右上角置顶横幅 -->
      <div v-if="note.pinned" class="ribbon-wrapper">
        <div class="ribbon">置顶</div>
      </div>
      <div class="note-header">
        <el-image :src="note.avatar" alt="用户头像" class="note-avatar">
          <template #error>
            <el-image src="/image/default.png" alt="用户头像" />
          </template>
        </el-image>
        <div class="note-user-info">
          <div class="note-username">{{ note.publisher }}</div>
          <div class="note-time">{{ formattedTime(note.createdTime) }}</div>
        </div>
        <div class="note-more">
          <el-dropdown @command="handleCommand" trigger="click">
            <span class="el-dropdown-link">
              <SvgIcon icon="icon-gengduo" />
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  :command="{ command: 'unfollow', note }"
                  v-if="
                    followees?.some((friend) => friend.id === note.userId) &&
                    auth.user?.id !== note.userId
                  ">
                  取消关注
                </el-dropdown-item>
                <el-dropdown-item
                  v-else-if="auth.user?.id !== note.userId"
                  :command="{ command: 'follow', note }">
                  关注他
                </el-dropdown-item>
                <el-dropdown-item
                  :command="{ command: 'delete', note }"
                  v-if="auth.user?.id === note.userId">
                  删除帖子
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
      <div class="note-tag-input">
        <el-tag
          class="note-tag"
          v-for="tag in note.tagsList"
          :key="tag.id"
          round>
          <SvgIcon
            icon="icon-number-sign"
            size="12px"
            style="margin-right: 5px"
            fill="currentColor" />
          {{ tag.name }}
        </el-tag>
      </div>
      <div class="note-content">
        <div class="note-text">{{ note.content }}</div>
        <div class="grid-container">
          <div
            v-for="attachment in note.attachmentsList"
            :key="attachment.url"
            class="grid-item">
            <el-image
              :src="attachment.url"
              :preview-src-list="note.attachmentsList.map((item) => item.url)"
              alt="帖子图片"
              fit="cover"
              class="grid-image" />
          </div>
        </div>
      </div>
      <div class="note-actions">
        <div class="action-item" @click="handleLike(note.id)">
          <SvgIcon
            icon="icon-dianzan"
            class="icon"
            :style="{
              fill: likedContentList.includes(note.id) ? '#00aeec' : ''
            }" />
          <span>{{ note.likes }}</span>
        </div>
        <div
          class="action-item"
          @click="
            () => {
              if (showCommentAreaId === note.id || !showCommentArea)
                showCommentArea = !showCommentArea
              showCommentAreaId = note.id
            }
          ">
          <SvgIcon icon="icon-pinglun2" class="icon" />
          <span>{{ note.comments }}</span>
        </div>
        <div class="action-item" @click="shareNote(note.id)">
          <SvgIcon icon="icon-fenxiang2" class="icon" />
          <span>{{ note.shares }}</span>
        </div>
      </div>
      <div
        class="note-comment"
        v-if="showCommentAreaId === note.id && showCommentArea">
        <CommentTree
          ref="commentTreeRefs"
          :theme-id="4"
          :content-id="note.id"
          :height="300"
          :page-size="5"
          :need-scroll="true">
          <div class="comment-input-container">
            <div class="user-avatar">
              <img
                :src="auth.user?.avatar || '/image/default.png'"
                alt="用户头像" />
            </div>
            <div class="comment-input-wrapper">
              <CommentInput
                @publish-content="
                  (content) => {
                    handleReply(content, note.id, index)
                  }
                " />
            </div>
          </div>
        </CommentTree>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { ref, nextTick, onBeforeMount } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { Note, NoteAttachment, Tag, User } from '@/types'
import SvgIcon from '@/components/SvgIcon.vue'
import { formattedTime } from '@/utils'
import socialService from '@/api/social'
import notesService, { NoteCreation, NoteQuery } from '@/api/notes'
import likesService, { LikedObject, Theme } from '@/api/likes'
import { ElMessage } from 'element-plus'
import tagsService, { TagCreation } from '@/api/tags'
import commentsService, {
  CommentRequest,
  Theme as CommentTheme
} from '@/api/comments'
import CommentTree from '@/components/comments/CommentTree.vue'
import CommentInput from '@/components/comments/CommentInput.vue'
// import { throttle } from 'lodash'
import mediaService from '@/api'
import eventBus from '@/utils/eventBus'

const props = defineProps<{
  friends: User[]
  followees: User[]
  followers: User[]
}>()

const emit = defineEmits<{
  (e: 'command', content: string): void
  (e: 'commands', content: string): void
}>()

const notesList = ref<Note[]>([])
const tagsList = ref<Tag[]>([])
const checkedTagsList = ref<Tag[]>([])
const likedContentList = ref<number[]>([])

const showCommentArea = ref(false)
const showCommentAreaId = ref(0)
const auth = useAuthStore()

const noteCreation = ref<NoteCreation>({
  userId: auth.user?.id,
  content: '',
  tagIdList: []
})

const commentTreeRefs = ref<InstanceType<typeof CommentTree>[]>()

const showTagPopover = ref(false)
const newTagInput = ref<string[]>([])

const selectTag = (tag: Tag) => {
  const index = checkedTagsList.value.findIndex((t) => t.name === tag.name)
  if (index !== -1) {
    // 若话题已选中，从选中列表中移除
    checkedTagsList.value.splice(index, 1)
  } else {
    // 若话题未选中，添加到选中列表
    if (checkedTagsList.value.length >= 6) {
      ElMessage.warning('最多拥有 6 个话题')
      return
    }
    checkedTagsList.value.push(tag)
  }
}

// 添加新话题，移除关闭弹出框逻辑
const addNewTag = () => {
  if (checkedTagsList.value.length >= 6) {
    ElMessage.warning('最多拥有 6 个话题')
    return
  }
  if (newTagInput.value.length > 0) {
    for (const tagName of newTagInput.value) {
      if (tagsList.value.some((tag) => tag.name === tagName)) {
        checkedTagsList.value.push(
          tagsList.value.find((tag) => tag.name === tagName) as Tag
        )
        newTagInput.value = newTagInput.value.filter((tag) => tag !== tagName)
        return
      }
      const newTag: Tag = {
        id: null,
        name: tagName.trim(),
        slug: tagName.trim() + Date.now(),
        count: 0,
        status: 1,
        createdTime: new Date().toISOString(),
        updatedTime: new Date().toISOString()
      }
      if (!checkedTagsList.value.some((t) => t.name === newTag.name)) {
        checkedTagsList.value.push(newTag)
      }
    }
  }
}

const removeTag = (tagName: string) => {
  checkedTagsList.value = checkedTagsList.value.filter(
    (tag) => tag.name !== tagName
  )
}

const handleClose = (tagName: string) => {
  checkedTagsList.value = checkedTagsList.value.filter(
    (item) => item.name !== tagName
  )
}

const handleCommand = async (val: { command: string; note: Note }) => {
  if (val.command === 'follow') {
    const res = await socialService.followUser(auth.user?.id, val.note.userId)
    if (res.code !== 200) {
      return
    }
  } else if (val.command === 'unfollow') {
    const res = await socialService.unfollowUser(auth.user?.id, val.note.userId)
    if (res.code !== 200) {
      return
    }
  } else if (val.command === 'delete') {
    const res = await notesService.delete([val.note.id])
    if (res.code !== 200) {
      return
    }
    getNotes()
  }
  emit('command', val.command)
}

const getNotes = async (params: NoteQuery = {}) => {
  const res = await notesService.getList(params)
  if (res.code !== 200) {
    return
  }
  // 对笔记进行排序，置顶的排在前面
  notesList.value = sortNotes(res.data.rows)
}

/**
 * 排序笔记：置顶的排在前面，同为置顶的按更新时间倒序排列
 */
const sortNotes = (notes: Note[]) => {
  return [...notes].sort((a, b) => {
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

const getTags = async () => {
  const res = await tagsService.getList({ page: 1, pageSize: 10 })
  if (res.code !== 200) {
    return
  }
  tagsList.value = res.data.rows
}

const uploadAttachments = async (images: File[]): Promise<string[]> => {
  for (const image of images) {
    if (image.size > 1024 * 1024 * 5) {
      ElMessage.error('图片大小不能超过 5MB')
      return
    }
  }
  // mediaService.uploadMultipleFilesToOSS(images, 'image')
  const res = await mediaService.uploadFiles(
    'image',
    images,
    () => {},
    null,
    false
  )
  if (res.code !== 200) {
    ElMessage.error('上传图片失败')
    return
  }
  return res.data
}

const handlePublish = async (val: string, images: File[]) => {
  let fileUrlList: string[] = []

  if (images.length > 0) {
    fileUrlList = await uploadAttachments(images)
  }

  if (newTagInput.value.length > 0) {
    const tagCreateList: TagCreation[] = []
    for (const tag of newTagInput.value) {
      tagCreateList.push({
        name: tag,
        slug: tag + Date.now()
      })
    }
    const result = await tagsService.addTags(tagCreateList)

    noteCreation.value.tagIdList = result.data
  }
  const newTagIds = checkedTagsList.value
    .map((tag) => tag.id) // 提取话题 id
    .filter((id) => id !== null && id !== undefined) // 过滤掉 null 和 undefined

  noteCreation.value.tagIdList = noteCreation.value.tagIdList.concat(newTagIds)
  noteCreation.value.content = val
  const res = await notesService.add(noteCreation.value)
  if (res.code !== 200) {
    ElMessage.error('发布失败')
    return
  }
  const attachmentList: NoteAttachment[] = []
  if (fileUrlList.length > 0) {
    for (const url of fileUrlList) {
      attachmentList.push({
        id: null,
        noteId: res.data.id,
        url,
        type: 'image',
        createdTime: ''
      })
    }
    const result = await notesService.addAttachments(attachmentList)
    if (result.code !== 200) {
      ElMessage.error('上传图片失败')
      return
    }
    res.data.attachmentsList = attachmentList
  }

  tagsList.value = []
  newTagInput.value = []
  checkedTagsList.value = []
  notesList.value.unshift(res.data)
  eventBus.emit('publishCompleted')
}

const handleReply = async (content: string, noteId: number, index: number) => {
  const params: CommentRequest = {
    theme: CommentTheme.notes,
    content: content,
    userId: auth.user?.id,
    contentId: noteId
  }
  const res = await commentsService.add(params)
  if (res.code !== 200) {
    ElMessage.error('评论失败')
    return
  }
  if (commentTreeRefs.value) {
    const newComment = (await commentsService.getDetail(res.data)).data
    // 找到对应的 CommentTree 组件实例并更新评论列表
    const commentTree = commentTreeRefs.value[index]
    if (commentTree) {
      commentTree.updateCommentList(newComment)
    }
  }
}
const isLiking = ref(false) // 新增点赞状态

const handleLike = async (val: number) => {
  if (auth.user?.id == null) {
    ElMessage({
      message: '请先登录',
      type: 'warning',
      grouping: true
    })
    return
  }
  if (isLiking.value) {
    return
  }
  isLiking.value = true
  const params: LikedObject = {
    theme: 'notes',
    userId: auth.user?.id,
    contentId: val
  }
  const res = await likesService.clickLikes(params)
  if (res.code !== 200) {
    ElMessage.error('操作失败')
    return
  }

  if (likedContentList.value.includes(val)) {
    for (const element of notesList.value) {
      if (element.id === val) {
        element.likes--
        break
      }
    }
    likedContentList.value = likedContentList.value.filter(
      (item) => item !== val
    )
  } else {
    for (const element of notesList.value) {
      if (element.id === val) {
        element.likes++
        break
      }
    }
    likedContentList.value.push(val)
  }
  let timeout = setTimeout(() => {
    isLiking.value = false
    clearTimeout(timeout)
  }, 5000)
}

const shareNote = async (val: number) => {
  navigator.clipboard
    .writeText(window.location.href + `?noteId=${val}`)
    .then(() => {
      ElMessage.success('复制成功')
    })
  const res = await notesService.addShares(val)

  notesList.value.forEach((item) => {
    if (item.id === val) {
      item.shares = res.data
    }
  })
}

const getLikedContent = async (theme: Theme, userId: number) => {
  const res = await likesService.getList({ theme, userId })
  if (res.code !== 200) {
    ElMessage.error('获取点赞列表失败')
    return
  }
  likedContentList.value = res.data
}

const activeTabIndex = ref(0)
const indicatorLeft = ref(0)
const tabWidth = ref(0)
const tabsRef = ref<HTMLElement | null>(null)
const indicatorRef = ref<HTMLElement | null>(null)
const isTransitionEnabled = ref(false)

const handleTabClick = (index: number) => {
  activeTabIndex.value = index
  updateIndicatorPosition()
  if (index === 0) {
    getNotes()
  } else if (index === 1) {
    const fridenIds = props.friends.map((friend) => friend.id)
    const params: NoteQuery = {
      userIds: fridenIds,
      page: 1,
      pageSize: 10
    }
    getNotes(params)
  }
}

const updateIndicatorPosition = () => {
  nextTick(() => {
    if (tabsRef.value) {
      const tabs = tabsRef.value.querySelectorAll('.tab')
      if (tabs[activeTabIndex.value]) {
        const rect = tabs[activeTabIndex.value].getBoundingClientRect()
        const tabsRect = tabsRef.value.getBoundingClientRect()
        tabWidth.value = rect.width
        indicatorLeft.value = rect.left - tabsRect.left
      }
    }
  })
}

onBeforeMount(async () => {
  await getNotes()
  if (auth.isOnlined) {
    getLikedContent('notes', auth.user?.id)
  }
  nextTick(() => {
    updateIndicatorPosition()
    // 延迟开启过渡效果
    setTimeout(() => {
      isTransitionEnabled.value = true
    }, 100)
  })
})
</script>
<style scoped>
.note-box {
  background-color: white;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.note-tag-input {
  width: 100%;
  padding: 5px;
}

.note-tag {
  margin-right: 10px;
  margin-bottom: 5px;
}

.tag-list {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
}

.tag-list .el-tag {
  cursor: pointer;
}

:deep(.el-tag__content) {
  display: flex;
  align-items: center;
}

.note-input {
  width: 100%;
  height: 80px;
  border: none;
  resize: none;
  outline: none;
  font-size: 14px;
  margin-bottom: 10px;
}

.button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: var(--bg-sub-color);
  color: var(--text-main-color);
  cursor: pointer;
}

.button:hover > svg {
  fill: var(--bg-hover-color);
}

.note-tools {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tool-icons {
  display: flex;
  gap: 15px;
}

.note-button {
  background-color: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 6px 16px;
  cursor: pointer;
}

.nav-tabs {
  display: flex;
  background-color: white;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  position: relative; /* 为指示器定位做准备 */
}

.tab {
  padding: 12px 20px;
  cursor: pointer;
  position: relative;
  transition: color 0.3s;
}

.tab.active {
  color: #1890ff;
  font-weight: bold;
}

.tab-indicator {
  position: absolute;
  bottom: 0;
  height: 2px;
  background-color: #1890ff;
}
/* 
.tab.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 20%;
  width: 60%;
  height: 2px;
  background-color: #1890ff;
} */

.note-item {
  background-color: white;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

.note-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.note-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.note-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 10px;
}

.note-username {
  font-weight: bold;
  font-size: 14px;
}

.note-time {
  color: #999;
  font-size: 12px;
}

.note-more {
  margin-left: auto;
  cursor: pointer;
  z-index: 1000;
}

.note-content {
  margin-bottom: 15px;
}

.note-text {
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 10px;
}

.grid-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr); /* 每行显示 3 个图片 */
  gap: 8px; /* 图片之间的间距 */
  margin-top: 10px;
}

.grid-item {
  position: relative;
  padding-top: 100%; /* 保持宽高比为 1:1 */
}

.grid-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 8px;
}

.note-actions {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  user-select: none;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #999;
  cursor: pointer;
}

.icon {
  width: 20px;
  height: 20px;
  cursor: pointer;
  opacity: 0.6;
}

.icon:hover {
  opacity: 1;
}

.note-comment {
  margin-top: 20px;
}

.comment-input-container {
  display: flex;
}

.user-avatar img {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  margin-top: 5px;
  margin-right: 12px;
}

.comment-input-wrapper {
  flex: 1;
  position: relative;
}

/* 横幅容器样式 */
.ribbon-wrapper {
  position: absolute;
  top: 0;
  right: 0;
  width: 150px;
  height: 150px;
  overflow: hidden;
  pointer-events: none; /* 确保不会影响点击事件 */
  z-index: 1;
}

/* 横幅样式 */
.ribbon {
  position: absolute;
  top: 30px;
  right: -40px;
  width: 170px;
  padding: 5px 0;
  background-color: #fb7299;
  color: white;
  text-align: center;
  font-size: 14px;
  font-weight: bold;
  transform: rotate(45deg);
  box-shadow: 0 3px 5px rgba(0, 0, 0, 0.2);
}
</style>
