<template>
  <div class="security-container">
    <div class="section-header">
      <h2>账号安全</h2>
      <p>管理您的账号安全信息</p>
    </div>

    <div v-if="currentView === ''">
      <div
        class="security-card email"
        @mousemove="onCardMove($event, 'email')"
        @mouseleave="onCardLeave('email')">
        <div class="icon-wrap">
          <SvgIcon icon="icon-youxiang" size="32" />
        </div>
        <div class="info">
          <div class="label">当前邮箱</div>
          <div class="value">{{ auth.user?.email }}</div>
        </div>
        <el-button class="action-btn" @click="currentView = 'email'"
          >更换邮箱</el-button
        >
        <div class="card-bg email-bg"></div>
      </div>
      <div
        class="security-card phone"
        @mousemove="onCardMove($event, 'phone')"
        @mouseleave="onCardLeave('phone')">
        <div class="icon-wrap">
          <SvgIcon icon="icon-shoujihao" size="32" />
        </div>
        <div class="info">
          <div class="label">当前手机号</div>
          <div class="value">{{ auth.user?.phone || '未绑定' }}</div>
        </div>
        <el-button class="action-btn" @click="currentView = 'phone'" disabled>
          {{ auth.user?.phone ? '更换手机号' : '即将上线' }}
        </el-button>
        <div class="card-bg phone-bg"></div>
      </div>
      <div
        class="security-card password"
        @mousemove="onCardMove($event, 'password')"
        @mouseleave="onCardLeave('password')">
        <div class="icon-wrap">
          <SvgIcon icon="icon-mima" size="32" />
        </div>
        <div class="info">
          <div class="label">密码安全</div>
          <div class="value">********</div>
        </div>
        <el-button class="action-btn" @click="currentView = 'password'"
          >修改密码</el-button
        >
        <div class="card-bg password-bg"></div>
      </div>
    </div>

    <div v-else>
      <EmailForm v-if="currentView === 'email'" @cancel="currentView = ''" />
      <PhoneForm v-if="currentView === 'phone'" @cancel="currentView = ''" />
      <PasswordForm
        v-if="currentView === 'password'"
        @cancel="currentView = ''" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import EmailForm from '@/components/security/EmailForm.vue'
import PhoneForm from '@/components/security/PhoneForm.vue'
import PasswordForm from '@/components/security/PasswordForm.vue'
import SvgIcon from '@/components/SvgIcon.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const currentView = ref('')

// 卡片动效
const onCardMove = (e: MouseEvent, type: string) => {
  const card = document.querySelector(`.security-card.${type}`) as HTMLElement
  if (!card) return
  const rect = card.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  card.style.setProperty('--mouse-x', `${x}px`)
  card.style.setProperty('--mouse-y', `${y}px`)
}
const onCardLeave = (type: string) => {
  const card = document.querySelector(`.security-card.${type}`) as HTMLElement
  if (!card) return
  card.style.removeProperty('--mouse-x')
  card.style.removeProperty('--mouse-y')
}
</script>

<style scoped>
.security-container {
  background-color: white;
  border-radius: 12px;
  padding: 32px 20px 32px 20px;
  box-shadow: 0 4px 32px 0 rgba(0, 0, 0, 0.08);
  max-width: 100%;
  margin: 0 auto;
}
.section-header {
  margin-bottom: 36px;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 18px;
}
.section-header h2 {
  font-size: 22px;
  color: #18191c;
  margin-bottom: 8px;
}
.section-header p {
  font-size: 15px;
  color: #61666d;
  margin: 0;
}
.security-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 20px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 16px 0 rgba(0, 0, 0, 0.06);
  margin-bottom: 28px;
  padding: 24px 32px;
  overflow: hidden;
  transition: box-shadow 0.3s, transform 0.2s;
  cursor: pointer;
  z-index: 1;
}
.security-card:hover {
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.12);
  transform: translateY(-2px) scale(1.02);
}
.security-card .icon-wrap {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
  border-radius: 50%;
  box-shadow: 0 2px 8px 0 rgba(80, 112, 255, 0.08);
}
.security-card.email .icon-wrap {
  background: linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%);
}
.security-card.phone .icon-wrap {
  background: linear-gradient(135deg, #fbc2eb 0%, #fdc2a2 100%);
}
.security-card.password .icon-wrap {
  background: linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%);
}
.security-card .info {
  flex: 1;
}
.security-card .label {
  font-size: 15px;
  color: #888fa1;
  margin-bottom: 4px;
}
.security-card .value {
  font-size: 18px;
  color: #222;
  font-weight: 600;
  letter-spacing: 0.5px;
}
.security-card .action-btn {
  margin-left: 24px;
  min-width: 110px;
}
.security-card .card-bg {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0.18;
  transition: background 0.3s;
}
.security-card.email .card-bg {
  background: radial-gradient(
    circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
    #a6c1ee 0%,
    #fbc2eb 100%
  );
}
.security-card.phone .card-bg {
  background: radial-gradient(
    circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
    #fdc2a2 0%,
    #fbc2eb 100%
  );
}
.security-card.password .card-bg {
  background: radial-gradient(
    circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
    #a1c4fd 0%,
    #c2e9fb 100%
  );
}
@media (max-width: 768px) {
  .security-container {
    padding: 12px 2vw;
  }
  .security-card {
    flex-direction: column;
    align-items: flex-start;
    padding: 18px 12px;
  }
  .security-card .action-btn {
    margin-left: 0;
    margin-top: 12px;
    width: 100%;
  }
}
</style>
