<template>
  <!-- 个人信息头部 -->
  <div class="user-header">
    <div class="user-avatar" @click="goToMyAvatar">
      <el-image :src="auth.user?.avatar" alt="用户头像">
        <template #error>
          <img src="/image/default.png" alt="用户头像" />
        </template>
      </el-image>
    </div>
    <div class="user-info">
      <div class="user-name-row">
        <div class="user-name">
          <span>{{ auth.user?.nickname }}</span>
          <span class="user-official">正式会员</span>
          <img class="user-badge" src="/image/vip.gif" alt="徽章" />
        </div>
        <div class="edit-profile">
          <el-button type="primary" size="small" @click="goToMyInfo"
            >编辑资料 ></el-button
          >
        </div>
      </div>
      <div class="user-level-row">
        <div class="level-bar">
          <div class="level-text">LV∞</div>
          <div class="level-progress" :style="{ width: '100%' }"></div>
        </div>
        <div class="level-info">∞</div>
      </div>
      <div class="user-stats-row">
        <div class="coin-info">
          <span class="coin-icon">S</span>
          <span>∞</span>
        </div>
      </div>
    </div>
  </div>

  <!-- 每日奖励区域 -->
  <div class="daily-rewards">
    <div class="reward-header">
      <div class="reward-icon-header">
        <span class="reward-emoji">🎁</span>
        <h3>每日奖励</h3>
      </div>
    </div>
    <div class="rewards-list">
      <div style="text-align: center; width: 100%">敬请期待</div>
      <!-- <div class="reward-item completed">
        <div class="reward-icon">
          <el-icon><Check /></el-icon>
        </div>
        <div class="reward-name">每日登录</div>
        <div class="reward-status">已完成</div>
      </div>
      <div class="reward-item completed">
        <div class="reward-icon">
          <el-icon><Check /></el-icon>
        </div>
        <div class="reward-name">每日签到</div>
        <div class="reward-status">已完成</div>
      </div>
      <div class="reward-item">
        <div class="reward-icon exp">
          <span>5</span>
          <span class="exp-text">EXP</span>
        </div>
        <div class="reward-name">每日分享(限PC端)</div>
        <div class="reward-status">未完成</div>
      </div> -->
    </div>
  </div>

  <!-- 成就勋章区域 -->
  <div class="achievements">
    <div class="section-header">
      <div class="reward-icon-header">
        <span class="reward-emoji">🏆</span>
        <h3>成就勋章</h3>
      </div>
      <span class="view-more" @click="goToAchievements">查看全部勋章 ></span>
    </div>
    <div class="achievements-list">
      <div style="text-align: center; width: 100%">敬请期待</div>

      <!-- <div class="achievement-item">
        <div class="achievement-icon">
          <img src="/public/image/default.png" alt="勋章图标" />
        </div>
        <div class="achievement-info">
          <div class="achievement-name">
            <span>有爱大佬</span>
            <span class="achievement-tag">稀有勋章</span>
          </div>
          <div class="achievement-desc">你的作品已经获得了20个赞！</div>
          <div class="achievement-date">获得时间：2023年7月15日</div>
        </div>
      </div>
      <div class="achievement-item">
        <div class="achievement-icon">
          <img src="/public/image/default.png" alt="勋章图标" />
        </div>
        <div class="achievement-info">
          <div class="achievement-name">
            <span>有爱粉丝</span>
            <span class="achievement-tag">稀有勋章</span>
          </div>
          <div class="achievement-desc">你已经获得了超过10个粉丝！</div>
          <div class="achievement-date">获得时间：2023年8月20日</div>
        </div>
      </div> -->
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useRouter } from 'vue-router'
import { Check } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'

const router = useRouter()
const auth = useAuthStore()

// 跳转到我的信息页面
const goToMyInfo = () => {
  router.push({ name: 'UserInformation' })
}

// 跳转到我的头像页面
const goToMyAvatar = () => {
  router.push({ name: 'MyAvatar' })
}

// 跳转到我的成就页面
const goToAchievements = () => {
  ElMessage.info('功能开发中，敬请期待')
}
</script>

<style scoped>
/* 用户头部样式 */
.user-header {
  display: flex;
  padding: 20px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  margin-bottom: 20px;
}

.user-avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 20px;
  cursor: pointer;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.user-name-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.user-name {
  display: flex;
  align-items: center;
}

.user-name span {
  font-size: 18px;
  font-weight: bold;
  color: #18191c;
}

.user-official {
  font-size: 12px;
  background-color: #f1f2f3;
  color: #83538f !important;
  padding: 1px 6px;
  border-radius: 4px;
  margin-left: 10px;
}

.user-badge {
  width: 18px;
  height: 18px;
  margin-left: 8px;
}

.user-level-row {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.level-bar {
  flex: 1;
  height: 16px;
  background-color: #f1f2f3;
  border-radius: 8px;
  position: relative;
  overflow: hidden;
  margin-right: 10px;
}

.level-text {
  position: absolute;
  left: 8px;
  top: 0;
  height: 16px;
  line-height: 16px;
  font-size: 12px;
  color: white;
  z-index: 2;
}

.level-progress {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  background-color: #fb7299;
  border-radius: 8px;
  z-index: 1;
}

.level-info {
  font-size: 12px;
  color: #61666d;
}

.user-stats-row {
  display: flex;
  align-items: center;
}

.coin-info {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #61666d;
}

.coin-icon {
  display: inline-block;
  width: 18px;
  height: 18px;
  line-height: 18px;
  text-align: center;
  background-color: #ffd100;
  color: white;
  border-radius: 50%;
  margin-right: 4px;
  font-weight: bold;
  font-size: 12px;
}

.coin-icon:nth-of-type(2) {
  margin-left: 10px;
  background-color: #00a1d6;
}

.edit-profile {
  margin-left: auto;
}

/* 每日奖励区域样式 */
.daily-rewards {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.reward-header {
  margin-bottom: 15px;
}

.reward-icon-header {
  display: flex;
  align-items: center;
}

.reward-emoji {
  font-size: 20px;
  margin-right: 8px;
}

.daily-rewards h3 {
  font-size: 18px;
  font-weight: bold;
  color: #18191c;
}

.rewards-list {
  display: flex;
  justify-content: space-between;
}

.reward-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 23%;
  padding: 15px 10px;
  border-radius: 8px;
  background-color: var(--bg-color);
  transition: all 0.3s;
}

.reward-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.reward-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: #e3e5e7;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 10px;
  font-size: 24px;
  color: #999;
}

.reward-icon.exp {
  background-color: #00a1d6;
  color: white;
  flex-direction: column;
  font-size: 16px;
  line-height: 1;
}

.exp-text {
  font-size: 12px;
  margin-top: 2px;
}

.reward-item.completed .reward-icon {
  background-color: #5cb85c;
  color: white;
}

.reward-name {
  font-size: 14px;
  margin-bottom: 5px;
  text-align: center;
}

.reward-status {
  font-size: 12px;
  color: var(--text-sub-color);
}

/* 成就勋章区域样式 */
.achievements {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.section-header h3 {
  font-size: 18px;
  font-weight: bold;
  color: #18191c;
}

.view-more {
  font-size: 14px;
  color: #00a1d6;
  cursor: pointer;
}

.achievements-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.achievement-item {
  display: flex;
  align-items: center;
  min-width: calc(50% - 40px);
  padding: 15px;
  background-color: var(--bg-color);
  border-radius: 8px;
  transition: all 0.3s;
}

.achievement-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.achievement-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 15px;
}

.achievement-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.achievement-name {
  display: flex;
  align-items: center;
  margin-bottom: 5px;
}

.achievement-name span:first-child {
  font-size: 16px;
  font-weight: bold;
  color: #18191c;
}

.achievement-tag {
  font-size: 12px;
  background-color: #00a1d6;
  color: white;
  padding: 1px 6px;
  border-radius: 4px;
  margin-left: 8px;
}

.achievement-desc {
  font-size: 12px;
  color: #61666d;
  margin-bottom: 5px;
}

.achievement-date {
  font-size: 12px;
  color: #9499a0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .rewards-list {
    flex-wrap: wrap;
    gap: 10px;
  }

  .reward-item {
    width: 48%;
    margin-bottom: 10px;
  }

  .achievement-item {
    width: 100%;
  }
}
</style>
