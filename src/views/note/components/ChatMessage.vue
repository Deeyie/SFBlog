<template>
  <div class="message-container" :class="{ 'message-mine': message.isMine }">
    <!-- 时间显示 -->
    <div v-if="showTimestamp" class="message-time">
      {{ formatTime(message.sendTime) }}
    </div>

    <div class="message-content">
      <!-- 头像 -->
      <el-image
        :src="message.senderAvatar"
        class="avatar"
        v-if="!message.isMine">
        <template #error>
          <el-image src="/image/default.png" />
        </template>
      </el-image>

      <!-- 消息内容 -->
      <div class="message-bubble" :class="getBubbleClass()">
        <!-- 已撤回消息 -->
        <div v-if="message.messageStatus === 2" class="recalled-message">
          <el-icon><InfoFilled /></el-icon>
          <span
            >{{
              message.isMine ? '你' : message.senderName
            }}
            撤回了一条消息</span
          >
        </div>

        <!-- 文本消息 -->
        <div v-else-if="message.messageType === 1" class="text-message">
          {{ message.content }}
        </div>

        <!-- 图片消息 -->
        <div v-else-if="message.messageType === 2" class="image-message">
          <el-image
            :src="message.content"
            :preview-src-list="[message.content]"
            fit="cover">
            <template #error>
              <div class="image-error">
                <el-icon><PictureFilled /></el-icon>
                <span>图片加载失败</span>
              </div>
            </template>
          </el-image>
        </div>

        <!-- 其他消息类型 -->
        <div v-else class="unknown-message">暂不支持的消息类型</div>
      </div>

      <el-image
        :src="message.senderAvatar"
        class="avatar"
        v-if="message.isMine">
        <template #error>
          <el-image src="/image/default.png" />
        </template>
      </el-image>
    </div>

    <!-- 消息操作菜单 -->
    <div class="message-actions" v-if="!isRecalled && message.isMine">
      <el-popover
        placement="top"
        trigger="hover"
        :width="80"
        :show-arrow="false">
        <template #reference>
          <el-icon class="action-icon"><MoreFilled /></el-icon>
        </template>
        <div class="action-menu">
          <div class="action-item" @click="handleRecall">撤回</div>
        </div>
      </el-popover>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, defineProps, defineEmits } from 'vue'
import { InfoFilled, PictureFilled, MoreFilled } from '@element-plus/icons-vue'
import { ChatMessageDTO } from '@/api/chat'

const props = defineProps<{
  message: ChatMessageDTO
  showTimestamp?: boolean
}>()

const emit = defineEmits<{
  (e: 'recall', messageId: number): void
}>()

const isRecalled = computed(() => props.message.messageStatus === 2)

// 获取消息气泡样式
const getBubbleClass = () => {
  let className = props.message.isMine ? 'bubble-mine' : 'bubble-other'

  if (props.message.messageType === 2) {
    className += ' image-bubble'
  }

  if (isRecalled.value) {
    className += ' recalled-bubble'
  }

  return className
}

// 格式化时间
const formatTime = (time: Date) => {
  if (!time) return ''

  const date = new Date(time)

  return date.toLocaleString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    month: 'short',
    day: 'numeric'
  })
}

// 处理撤回
const handleRecall = () => {
  emit('recall', props.message.messageId)
}
</script>

<style scoped>
.message-container {
  margin-bottom: 16px;
  position: relative;
}

.message-time {
  text-align: center;
  font-size: 12px;
  color: #999;
  margin: 16px 0 8px;
}

.message-content {
  display: flex;
  align-items: flex-start;
}

.message-mine .message-content {
  justify-content: flex-end;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  flex-shrink: 0;
  margin: 0 8px;
}

.message-bubble {
  max-width: 60%;
  padding: 10px;
  border-radius: 12px;
  position: relative;
}

.bubble-other {
  background-color: #fff;
  border: 1px solid #e0e0e0;
  border-top-left-radius: 0;
}

.bubble-mine {
  background-color: #e1f3ff;
  border-top-right-radius: 0;
}

.recalled-bubble {
  background-color: #f5f5f5 !important;
  border-color: #e0e0e0 !important;
}

.recalled-message {
  display: flex;
  align-items: center;
  color: #999;
  font-size: 13px;
}

.recalled-message .el-icon {
  margin-right: 4px;
}

.text-message {
  font-size: 14px;
  line-height: 1.4;
  word-break: break-word;
  white-space: pre-wrap;
}

.image-bubble {
  padding: 4px;
}

.image-message .el-image {
  max-width: 240px;
  max-height: 240px;
  border-radius: 8px;
  overflow: hidden;
}

.image-error {
  width: 240px;
  height: 180px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
  color: #999;
}

.image-error .el-icon {
  font-size: 40px;
  margin-bottom: 8px;
}

.unknown-message {
  color: #999;
  font-style: italic;
}

.message-actions {
  position: absolute;
  right: -24px;
  top: 4px;
  visibility: hidden;
}

.message-mine .message-actions {
  right: auto;
  left: -24px;
}

.message-container:hover .message-actions {
  visibility: visible;
}

.action-icon {
  cursor: pointer;
  padding: 4px;
  border-radius: 50%;
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.action-menu {
  font-size: 13px;
}

.action-item {
  padding: 4px 0;
  text-align: center;
  cursor: pointer;
  color: #606266;
}

.action-item:hover {
  color: #409eff;
}
</style>
