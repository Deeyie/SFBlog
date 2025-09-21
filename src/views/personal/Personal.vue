<template>
  <div class="personal-page">
    <div class="page-content">
      <div class="left-nav">
        <!-- 顶部标题栏 -->
        <div class="page-header">
          <div class="header-title">个人中心</div>
        </div>
        <div class="nav-group">
          <router-link
            :to="{ name: 'PersonalHome' }"
            custom
            v-slot="{ navigate, isExactActive }">
            <div
              @click="navigate"
              :class="['nav-item', { active: isExactActive }]">
              <el-icon><House /></el-icon>
              <span>首页</span>
            </div>
          </router-link>
          <router-link
            :to="{ name: 'UserInformation' }"
            custom
            v-slot="{ navigate, isActive }">
            <div @click="navigate" :class="['nav-item', { active: isActive }]">
              <el-icon><User /></el-icon>
              <span>我的信息</span>
            </div>
          </router-link>
          <router-link
            :to="{ name: 'MyAvatar' }"
            custom
            v-slot="{ navigate, isActive }">
            <div @click="navigate" :class="['nav-item', { active: isActive }]">
              <el-icon><Picture /></el-icon>
              <span>我的头像</span>
            </div>
          </router-link>
          <router-link
            :to="{ name: 'UserSecurity' }"
            custom
            v-slot="{ navigate, isActive }">
            <div @click="navigate" :class="['nav-item', { active: isActive }]">
              <el-icon><Lock /></el-icon>
              <span>账号安全</span>
            </div>
          </router-link>
          <!-- <router-link
            :to="{ name: 'Notifications' }"
            custom
            v-slot="{ navigate, isActive }">
            <div @click="navigate" :class="['nav-item', { active: isActive }]">
              <el-icon><Bell /></el-icon>
              <span>消息中心</span>
              <span class="badge" v-if="unreadCount > 0">{{
                unreadCount
              }}</span>
            </div>
          </router-link> -->
        </div>
      </div>
      <!-- 右侧内容区域 -->
      <div class="right-content">
        <router-view v-slot="{ Component }">
          <keep-alive>
            <component :is="Component" />
          </keep-alive>
        </router-view>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  House,
  Bell,
  Medal,
  Wallet,
  User,
  Picture,
  Lock,
  ShoppingCart
} from '@element-plus/icons-vue'

// 模拟未读消息数量
const unreadCount = ref(3)
</script>

<style scoped>
.personal-page {
  max-width: 70%;
  margin: 10px auto 0 auto;
  min-height: calc(100vh - 130px);
  padding: 20px;
  background-color: #f1f2f3;
}

.page-header {
  height: 40px;
  background-color: white;
  border-bottom: 1px solid #e3e5e7;
  display: flex;
  align-items: center;
  text-align: center;
  justify-content: center;
  padding: 0 20px;
}

.header-title {
  font-size: 16px;
  font-weight: bold;
  color: #696e7a;
  text-align: center;
}

.page-content {
  display: flex;
  max-width: 1200px;
  gap: 20px;
}

/* 左侧导航样式 */
.left-nav {
  width: 180px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  height: fit-content;
  overflow: hidden;
}

.nav-group {
  padding: 10px 0;
  border-bottom: 1px solid #f1f2f3;
}

.nav-group:last-child {
  border-bottom: none;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 10px 20px;
  cursor: pointer;
  transition: all 0.3s;
  color: #61666d;
  font-size: 14px;
  text-decoration: none;
  position: relative;
}

.nav-item:hover {
  background-color: #f6f7f8;
  color: #00a1d6;
}

.nav-item.active {
  background-color: #00a1d6;
  color: white;
  font-weight: bold;
}

.badge {
  position: absolute;
  right: 15px;
  background-color: #fb7299;
  color: white;
  border-radius: 10px;
  padding: 0 6px;
  font-size: 12px;
  height: 18px;
  line-height: 18px;
  min-width: 18px;
  text-align: center;
}

.nav-item .el-icon {
  margin-right: 10px;
  font-size: 16px;
}

/* 右侧内容区域样式 */
.right-content {
  flex: 1;
  color: #18191c;
}
</style>
