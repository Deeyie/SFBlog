<template>
  <div class="social-layout">
    <!-- 左侧栏 -->
    <div class="left-sidebar">
      <!-- 用户信息卡片 -->
      <div class="user-card">
        <div class="user-header">
          <el-image class="avatar" :src="auth.user?.avatar" alt="用户头像">
            <template #error>
              <img
                src="/image/default.png"
                alt="用户头像"
                style="width: 100%; height: 100%" />
            </template>
          </el-image>
          <div class="user-name">{{ auth.user?.nickname }}</div>
          <div class="user-tag">
            {{ auth.user?.status ? auth.user?.username : '访客' }}
          </div>
        </div>
        <div class="user-stats" v-if="auth.user">
          <div class="stat-item">
            <div class="stat-value">{{ auth.user?.posts }}</div>
            <div class="stat-label">发布</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ auth.user?.followerCount }}</div>
            <div class="stat-label">粉丝</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ auth.user?.followCount }}</div>
            <div class="stat-label">关注</div>
          </div>
        </div>
      </div>

      <!-- 在线聊天 -->
      <div class="live-section" v-if="auth.user">
        <div class="section-header">
          <span>我的好友({{ auth.user?.friendCount || 0 }})</span>
          <span class="more-link" @click="openChatPage">聊天 ></span>
        </div>
        <div class="live-list">
          <div
            v-for="(friend, index) in friends"
            :key="index"
            class="live-item"
            @click="startChat(friend)">
            <div class="friend-avatar-container">
              <el-image
                :src="friend?.avatar"
                alt="好友头像"
                class="live-avatar">
                <template #error>
                  <el-image src="/image/default.png" />
                </template>
              </el-image>
              <div
                class="online-status"
                :class="{ online: onlineUsers.includes(friend.id) }"></div>
            </div>
            <div class="live-info">
              <div class="live-name">{{ friend?.nickname }}</div>
              <div class="live-desc">
                {{ friend?.biography || '这个人很懒，什么都没写~' }}
              </div>
            </div>
          </div>
          <div v-if="friends.length === 0" class="empty-friends">
            <p>暂无好友</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 中间内容区 -->
    <div class="main-content">
      <NoteArea
        :friends="friends"
        :followers="followers"
        :followees="followees"
        @command="handleCommand" />
    </div>

    <!-- 右侧栏 -->
    <div class="right-sidebar">
      <!-- 热榜区域 -->
      <div class="trending-section">
        <div class="section-title">热门话题</div>
        <div class="trending-list">
          <div
            v-for="(item, index) in tagsList"
            :key="index"
            class="trending-item">
            <div class="trending-icon" v-if="item.count > 0">热</div>
            <div class="trending-content">
              <div class="trending-title">{{ item.name }}</div>
              <div class="trending-stats">{{ item.count }}讨论</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeMount, ref, onMounted, onUnmounted } from 'vue'
import socialService from '@/api/social'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import { Tag, User } from '@/types'
import NoteArea from './components/NoteArea.vue'
import tagsService from '@/api/tags'
import { ChatWebSocket } from '@/api/chat'
import { ElMessage } from 'element-plus'

const auth = useAuthStore()
const router = useRouter()
const friends = ref<User[]>([])
const followees = ref<User[]>([])
const followers = ref<User[]>([])
const tagsList = ref<Tag[]>([])
const onlineUsers = ref<number[]>([])
const chatWs = ref<ChatWebSocket | null>(null)

const handleCommand = async (command: string) => {
  getUsers('followees')
  getUsers('friends')
  auth.refreshUser()
}

const getUsers = async (type: string) => {
  const res = await socialService.getList(auth.user?.id, type)
  if (res.code !== 200) {
    return
  }
  if (type === 'friends') {
    friends.value = res.data
  } else if (type === 'followers') {
    followers.value = res.data
  } else if (type === 'followees') {
    followees.value = res.data
  }
}

const getTags = async () => {
  const res = await tagsService.getList({ page: 1, pageSize: 20 })
  if (res.code !== 200) {
    return
  }
  tagsList.value = res.data.rows
}

// 打开聊天页面
const openChatPage = () => {
  ElMessage.info('敬请期待')
  // router.push({ name: 'Chat' })
}

// 开始与特定好友的聊天
const startChat = (friend: User) => {
  ElMessage.info('敬请期待')
  // router.push({
  //   name: 'Chat',
  //   query: { targetId: friend.id }
  // })
}

// 初始化WebSocket连接，仅用于监听在线状态
// const initWebSocket = () => {
//   if (!auth.user?.id) return

//   chatWs.value = new ChatWebSocket()
//   chatWs.value.connect()

//   // 监听用户上线
//   chatWs.value.onUserOnline((uid) => {
//     if (!onlineUsers.value.includes(uid)) {
//       onlineUsers.value.push(uid)
//     }
//   })

//   // 监听用户离线
//   chatWs.value.onUserOffline((uid) => {
//     onlineUsers.value = onlineUsers.value.filter((id) => id !== uid)
//   })
// }

onBeforeMount(() => {
  if (auth.isOnlined) {
    getUsers('followees')
    getUsers('followers')
    getUsers('friends')
  }
  getTags()
})

onMounted(() => {
  if (auth.isOnlined) {
    // initWebSocket()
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
.social-layout {
  display: flex;
  width: 100%;
  max-width: 1200px;
  min-height: 85vh;
  margin: 10px auto 0 auto;
  gap: 20px;
  padding: 20px;
  background-color: #f5f5f5;
  font-family: Arial, sans-serif;
}

/* 左侧栏样式 */
.left-sidebar {
  width: 240px;
  flex-shrink: 0;
}

.user-card {
  background-color: white;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.user-header {
  text-align: center;
  margin-bottom: 15px;
}

.avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  margin-bottom: 10px;
}

.user-name {
  font-weight: bold;
  font-size: 16px;
}

.user-tag {
  color: #ff6b6b;
  font-size: 12px;
  margin-top: 5px;
}

.user-stats {
  display: flex;
  justify-content: space-between;
  text-align: center;
}

.stat-value {
  font-weight: bold;
  font-size: 16px;
}

.stat-label {
  color: #999;
  font-size: 12px;
}

.live-section {
  background-color: white;
  border-radius: 8px;
  padding: 15px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  font-weight: bold;
}

.more-link {
  color: #999;
  font-size: 12px;
  cursor: pointer;
}

.live-item {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.live-item:hover {
  background-color: #f0f0f0;
}

.friend-avatar-container {
  position: relative;
  margin-right: 10px;
}

.online-status {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: #aaa;
  border: 2px solid white;
}

.online-status.online {
  background-color: #67c23a;
}

.live-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}

.empty-friends {
  text-align: center;
  color: #999;
  padding: 10px;
  font-size: 14px;
}

/* 中间内容区 */
.main-content {
  flex: 1;
}

/* 右侧栏样式 */
.right-sidebar {
  width: 280px;
  flex-shrink: 0;
}

.trending-section {
  background-color: white;
  border-radius: 8px;
  padding: 15px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-weight: bold;
  margin-bottom: 15px;
}

.trending-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.trending-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.trending-icon {
  background-color: #ff6b6b;
  color: white;
  font-size: 12px;
  padding: 2px 4px;
  border-radius: 2px;
  margin-right: 8px;
  margin-top: 2px;
}

.trending-title {
  font-size: 14px;
  margin-bottom: 5px;
}

.trending-stats {
  color: #999;
  font-size: 12px;
}
</style>
