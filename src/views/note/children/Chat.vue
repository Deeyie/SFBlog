<template>
  <div class="chat-container">
    <!-- 左侧会话列表 -->
    <div class="session-list">
      <div class="session-header">
        <h3>我的消息</h3>
        <el-badge
          :value="unreadTotal"
          class="unread-badge"
          :hidden="unreadTotal === 0">
          <el-icon><Bell /></el-icon>
        </el-badge>
      </div>
      <div v-if="sessionList.length === 0" class="empty-sessions">
        <SvgIcon icon="icon-empty" size="60" />
        <p>暂无聊天记录</p>
      </div>
      <div v-else class="session-items">
        <div
          v-for="session in sessionList"
          :key="session.sessionId"
          class="session-item"
          :class="{ active: activeSession?.sessionId === session.sessionId }"
          @click="selectSession(session)">
          <div class="avatar-container">
            <el-badge
              :value="session.unreadCount"
              :hidden="session.unreadCount === 0">
              <el-image :src="session.targetAvatar" class="avatar">
                <template #error>
                  <el-image src="/image/default.png" />
                </template>
              </el-image>
            </el-badge>
            <div
              class="online-status"
              :class="{ online: onlineUsers.includes(session.targetId) }"></div>
          </div>
          <div class="session-info">
            <div class="name">{{ session.targetName }}</div>
            <div class="last-message">{{ formatLastMessage(session) }}</div>
          </div>
          <div class="time">
            {{ formatSessionTime(session.lastActiveTime) }}
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧聊天窗口 -->
    <div class="chat-window">
      <div v-if="!activeSession" class="no-chat-selected">
        <SvgIcon icon="icon-pinglun2" size="80" />
        <p>请选择一个聊天</p>
      </div>
      <template v-else>
        <div class="chat-header">
          <div class="chat-title">
            <h3>{{ activeSession.targetName }}</h3>
            <div class="status-tag" :class="{ online: isTargetOnline }">
              {{ isTargetOnline ? '在线' : '离线' }}
            </div>
          </div>
          <div class="chat-actions">
            <el-button
              type="primary"
              plain
              size="small"
              @click="loadMoreHistory">
              <el-icon><Plus /></el-icon>加载更多
            </el-button>
          </div>
        </div>

        <div class="chat-messages" ref="messagesContainerRef">
          <div class="loading-history" v-if="loadingHistory">
            <el-icon class="is-loading"><Loading /></el-icon>
            加载历史消息中...
          </div>

          <div v-if="messages.length === 0" class="empty-messages">
            <SvgIcon icon="icon-empty" size="60" />
            <p>暂无聊天记录，发送一条消息开始聊天吧</p>
          </div>

          <template v-else>
            <ChatMessage
              v-for="message in messages"
              :key="message.messageId"
              :message="message"
              @recall="handleRecall" />
          </template>
        </div>

        <div class="chat-input">
          <el-input
            v-model="messageInput"
            type="textarea"
            :rows="3"
            placeholder="请输入消息..."
            @keydown.enter.prevent="sendMessage"
            resize="none" />
          <div class="input-actions">
            <el-upload
              action=""
              :http-request="uploadImage"
              :show-file-list="false"
              accept="image/*">
              <el-button type="primary" plain>
                <el-icon><Picture /></el-icon>
              </el-button>
            </el-upload>
            <el-button
              type="primary"
              @click="sendMessage"
              :disabled="!messageInput.trim()">
              发送
            </el-button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import {
  chatApi,
  ChatWebSocket,
  ChatMessageDTO,
  ChatSessionDTO
} from '@/api/chat'
import { useAuthStore } from '@/stores/auth'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Bell, Plus, Loading, Picture } from '@element-plus/icons-vue'
import SvgIcon from '@/components/SvgIcon.vue'
import ChatMessage from '../components/ChatMessage.vue'
import { formatDistanceToNow } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import mediaService from '@/api'

const auth = useAuthStore()
const userId = computed(() => auth.user?.id)

// 会话相关
const sessionList = ref<ChatSessionDTO[]>([])
const activeSession = ref<ChatSessionDTO | null>(null)
const unreadTotal = computed(() =>
  sessionList.value.reduce((total, session) => total + session.unreadCount, 0)
)

// 消息相关
const messages = ref<ChatMessageDTO[]>([])
const messageInput = ref('')
const messagesContainerRef = ref<HTMLElement | null>(null)
const currentPage = ref(1)
const pageSize = ref(20)
const loadingHistory = ref(false)
const hasMoreHistory = ref(true)

// WebSocket相关
const chatWs = ref<ChatWebSocket | null>(null)
const onlineUsers = ref<number[]>([])
const isTargetOnline = computed(() =>
  activeSession.value
    ? onlineUsers.value.includes(activeSession.value.targetId)
    : false
)

// 初始化WebSocket
const initWebSocket = () => {
  if (!userId.value) return
  console.log('initWebSocket', userId.value)
  chatWs.value = new ChatWebSocket()
  chatWs.value.connect()

  // 监听消息
  chatWs.value.onChatMessage((message) => {
    // 如果是当前会话的消息，直接添加到消息列表
    if (
      activeSession.value &&
      ((message.senderId === activeSession.value.targetId &&
        message.receiverId === userId.value) ||
        (message.senderId === userId.value &&
          message.receiverId === activeSession.value.targetId))
    ) {
      messages.value.push(message)
      scrollToBottom()

      // 如果不是自己发送的消息，则标记为已读
      if (!message.isMine) {
        markMessageRead(message.messageId)
      }
    }

    // 更新会话列表
    updateSessionWithNewMessage(message)
  })

  // 监听用户上线
  chatWs.value.onUserOnline((uid) => {
    if (!onlineUsers.value.includes(uid)) {
      onlineUsers.value.push(uid)
    }
  })

  // 监听用户离线
  chatWs.value.onUserOffline((uid) => {
    onlineUsers.value = onlineUsers.value.filter((id) => id !== uid)
  })
}

// 获取会话列表
const getSessionList = async () => {
  if (!userId.value) return

  try {
    const res = await chatApi.getSessionList(userId.value)
    if (res.data && Array.isArray(res.data)) {
      sessionList.value = res.data
    }
  } catch (error) {
    console.error('获取会话列表失败', error)
  }
}

// 选择会话
const selectSession = async (session: ChatSessionDTO) => {
  activeSession.value = session
  messageInput.value = ''
  currentPage.value = 1
  hasMoreHistory.value = true

  // 清空消息列表
  messages.value = []

  // 获取会话消息
  await getHistoryMessages()

  // 标记会话已读
  if (session.unreadCount > 0) {
    try {
      await chatApi.markSessionRead(session.sessionId)
      // 更新会话列表中的未读数
      session.unreadCount = 0
    } catch (error) {
      console.error('标记会话已读失败', error)
    }
  }
}

// 获取历史消息
const getHistoryMessages = async () => {
  if (
    !activeSession.value ||
    !userId.value ||
    loadingHistory.value ||
    !hasMoreHistory.value
  )
    return

  loadingHistory.value = true

  try {
    const res = await chatApi.getHistoryMessages(
      userId.value,
      activeSession.value.targetId,
      currentPage.value,
      pageSize.value
    )

    if (res.data && Array.isArray(res.data)) {
      // 消息按时间排序（从早到晚）
      const sortedMessages = [...res.data].sort(
        (a, b) =>
          new Date(a.sendTime).getTime() - new Date(b.sendTime).getTime()
      )

      // 如果是第一页，直接赋值；否则，将新消息添加到前面
      if (currentPage.value === 1) {
        messages.value = sortedMessages
      } else {
        messages.value = [...sortedMessages, ...messages.value]
      }

      // 判断是否还有更多历史消息
      hasMoreHistory.value = res.data.length >= pageSize.value

      // 滚动到底部（仅当是第一页时）
      if (currentPage.value === 1) {
        await nextTick()
        scrollToBottom()
      }
    }
  } catch (error) {
    console.error('获取历史消息失败', error)
    ElMessage.error('获取历史消息失败')
  } finally {
    loadingHistory.value = false
  }
}

// 加载更多历史消息
const loadMoreHistory = async () => {
  if (loadingHistory.value || !hasMoreHistory.value) return

  currentPage.value++
  await getHistoryMessages()
}

// 发送消息
const sendMessage = async () => {
  if (!messageInput.value.trim() || !activeSession.value || !userId.value)
    return

  const newMessage: ChatMessageDTO = {
    messageId: 0, // 后端会赋值
    senderId: userId.value,
    receiverId: activeSession.value.targetId,
    messageType: 1, // 文本消息
    content: messageInput.value.trim(),
    messageStatus: 0, // 未读
    sendTime: new Date(),
    readTime: new Date(),
    senderName: auth.user?.nickname || '',
    senderAvatar: auth.user?.avatar || '',
    isMine: true
  }

  try {
    const res = await chatApi.sendMessage(newMessage)
    if (res.data) {
      // 先把临时消息添加到列表，然后用实际返回的消息替换
      messages.value.push(res.data)
      // 清空输入框
      messageInput.value = ''
      // 滚动到底部
      scrollToBottom()

      // 更新会话列表
      updateSessionWithNewMessage(res.data)
    }
  } catch (error) {
    console.error('发送消息失败', error)
    ElMessage.error('发送消息失败')
  }
}

// 上传图片
const uploadImage = async (options: any) => {
  if (!activeSession.value || !userId.value) return

  const file = options.file
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过5MB')
    return
  }

  try {
    // 上传图片
    const res = await mediaService.uploadFiles(
      'image',
      [file],
      () => {},
      null,
      false
    )
    if (res.code !== 200 || !res.data || res.data.length === 0) {
      ElMessage.error('图片上传失败')
      return
    }

    // 发送图片消息
    const imageUrl = res.data[0]
    const newMessage: ChatMessageDTO = {
      messageId: 0,
      senderId: userId.value,
      receiverId: activeSession.value.targetId,
      messageType: 2, // 图片消息
      content: imageUrl,
      messageStatus: 0,
      sendTime: new Date(),
      readTime: new Date(),
      senderName: auth.user?.nickname || '',
      senderAvatar: auth.user?.avatar || '',
      isMine: true
    }

    const msgRes = await chatApi.sendMessage(newMessage)
    if (msgRes.data) {
      messages.value.push(msgRes.data)
      scrollToBottom()

      // 更新会话列表
      updateSessionWithNewMessage(msgRes.data)
    }
  } catch (error) {
    console.error('发送图片失败', error)
    ElMessage.error('发送图片失败')
  }
}

// 标记消息已读
const markMessageRead = async (messageId: number) => {
  try {
    await chatApi.markMessageRead(messageId)
  } catch (error) {
    console.error('标记消息已读失败', error)
  }
}

// 撤回消息
const handleRecall = async (messageId: number) => {
  if (!userId.value) return

  try {
    await ElMessageBox.confirm('确定要撤回这条消息吗？', '撤回消息', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await chatApi.recallMessage(messageId, userId.value)

    // 更新消息状态
    const index = messages.value.findIndex((msg) => msg.messageId === messageId)
    if (index !== -1) {
      messages.value[index].messageStatus = 2 // 已撤回
    }
  } catch (error) {
    console.error('撤回消息失败', error)
  }
}

// 更新会话列表中的会话
const updateSessionWithNewMessage = (message: ChatMessageDTO) => {
  const isCurrentUserSender = message.senderId === userId.value
  const otherUserId = isCurrentUserSender
    ? message.receiverId
    : message.senderId

  // 检查会话是否已存在
  const sessionIndex = sessionList.value.findIndex(
    (session) =>
      (session.userId === userId.value && session.targetId === otherUserId) ||
      (session.userId === otherUserId && session.targetId === userId.value)
  )

  if (sessionIndex !== -1) {
    // 会话已存在，更新会话
    const session = sessionList.value[sessionIndex]
    session.lastMessage = message.content
    session.lastMessageId = message.messageId
    session.lastMessageType = message.messageType
    session.lastActiveTime = message.sendTime

    // 如果消息不是自己发的且不是当前活跃会话，增加未读数
    if (
      !isCurrentUserSender &&
      (!activeSession.value ||
        activeSession.value.targetId !== message.senderId)
    ) {
      session.unreadCount++
    }

    // 将该会话移到最前面
    sessionList.value.splice(sessionIndex, 1)
    sessionList.value.unshift(session)
  } else {
    // 会话不存在，创建新会话
    const newSession: ChatSessionDTO = {
      sessionId: 0, // 临时ID，实际应该由后端生成
      userId: userId.value!,
      targetId: otherUserId,
      sessionType: 1, // 单聊
      unreadCount: isCurrentUserSender ? 0 : 1,
      lastActiveTime: message.sendTime,
      targetName: isCurrentUserSender ? '' : message.senderName, // 可能需要从其他地方获取
      targetAvatar: isCurrentUserSender ? '' : message.senderAvatar, // 可能需要从其他地方获取
      lastMessage: message.content,
      lastMessageId: message.messageId,
      lastMessageType: message.messageType
    }

    // 添加到会话列表最前面
    sessionList.value.unshift(newSession)
  }

  // 如果需要的话，重新获取完整会话列表
  // getSessionList()
}

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainerRef.value) {
      messagesContainerRef.value.scrollTop =
        messagesContainerRef.value.scrollHeight
    }
  })
}

// 格式化会话时间
const formatSessionTime = (time: Date) => {
  if (!time) return ''

  const date = new Date(time)

  // 如果是今天，只显示时间
  if (new Date().toDateString() === date.toDateString()) {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // 否则显示相对时间
  return formatDistanceToNow(date, { locale: zhCN, addSuffix: true })
}

// 格式化最后一条消息
const formatLastMessage = (session: ChatSessionDTO) => {
  if (!session.lastMessage) return ''

  // 根据消息类型格式化
  switch (session.lastMessageType) {
    case 1: // 文本
      return session.lastMessage.length > 15
        ? session.lastMessage.substring(0, 15) + '...'
        : session.lastMessage
    case 2: // 图片
      return '[图片]'
    case 3: // 文件
      return '[文件]'
    default:
      return session.lastMessage
  }
}

// 监听会话变化，重新获取消息
watch(activeSession, async (newSession) => {
  if (newSession) {
    await getHistoryMessages()
  }
})

// 生命周期钩子
onMounted(async () => {
  if (auth.isOnlined && userId.value) {
    await getSessionList()
    initWebSocket()
  }
})

onUnmounted(() => {
  // 断开WebSocket连接
  if (chatWs.value) {
    chatWs.value.disconnect()
  }
})
</script>

<style scoped>
.chat-container {
  display: flex;
  height: 600px;
  background-color: var(--bg-main-color);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

/* 会话列表样式 */
.session-list {
  width: 300px;
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
}

.session-header {
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.session-header h3 {
  margin: 0;
  font-size: 16px;
  color: var(--text-main-color);
}

.session-items {
  flex: 1;
  overflow-y: auto;
}

.session-item {
  padding: 12px 16px;
  display: flex;
  align-items: flex-start;
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
  transition: background-color 0.3s;
}

.session-item:hover {
  background-color: var(--bg-hover-color);
}

.session-item.active {
  background-color: rgba(64, 158, 255, 0.1);
}

.avatar-container {
  position: relative;
  margin-right: 12px;
}

.avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.online-status {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #aaa;
  border: 2px solid var(--bg-main-color);
}

.online-status.online {
  background-color: #67c23a;
}

.session-info {
  flex: 1;
  min-width: 0;
}

.name {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-main-color);
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.last-message {
  font-size: 12px;
  color: var(--text-sub-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.time {
  font-size: 11px;
  color: var(--text-sub-color);
  min-width: 60px;
  text-align: right;
}

.empty-sessions {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-sub-color);
}

.empty-sessions p {
  margin-top: 8px;
}

/* 聊天窗口样式 */
.chat-window {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.no-chat-selected {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-sub-color);
}

.no-chat-selected p {
  margin-top: 16px;
  font-size: 16px;
}

.chat-header {
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-title {
  display: flex;
  align-items: center;
}

.chat-title h3 {
  margin: 0;
  font-size: 16px;
  color: var(--text-main-color);
}

.status-tag {
  margin-left: 8px;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
  background-color: #f0f0f0;
  color: #aaa;
}

.status-tag.online {
  background-color: #f0f9eb;
  color: #67c23a;
}

.chat-messages {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  background-color: #f7f7f7;
}

.loading-history {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 0;
  font-size: 12px;
  color: var(--text-sub-color);
}

.loading-history .el-icon {
  margin-right: 6px;
}

.empty-messages {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-sub-color);
}

.chat-input {
  padding: 12px 16px;
  border-top: 1px solid var(--border-color);
}

.input-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
  gap: 8px;
}
</style>
