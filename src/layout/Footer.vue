<template>
  <footer v-if="state" class="footer-container">
    <div class="footer-main">
      <div class="footer-left">
        <div class="logo-container">
          <img src="/image/logo.png" alt="Logo" class="footer-logo" />
          <div class="site-name">{{ BLOG_NAME }}</div>
        </div>
        <div class="footer-slogan">探索、创新、分享</div>
        <div class="social-links">
          <a
            href="https://github.com/Deeyie"
            class="social-link"
            title="GitHub">
            <SvgIcon icon="icon-GitHub" size="22" />
          </a>
          <a
            href="https://space.bilibili.com/149921408"
            class="social-link"
            title="B站">
            <SvgIcon icon="icon-bzhan" size="22" />
          </a>
          <a
            href="https://v.douyin.com/i57nFb66/ 4@0.com"
            class="social-link"
            title="抖音">
            <SvgIcon icon="icon-douyin" size="22" />
          </a>
        </div>
      </div>

      <div class="footer-right">
        <div class="runtime-card">
          <div class="runtime-icon">
            <SvgIcon
              icon="icon-a-shapelivepressedfalse"
              style="fill: #6366f1" />
          </div>
          <div class="runtime-text">
            <div class="runtime-label">本站已运行</div>
            <div class="runtime-value">{{ appRunTime }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="copyright-bar">
      <div class="copyright-text">
        <span>Copyright © {{ currentYear }}</span>
        <span class="highlight">{{ BLOG_NAME }}</span>
      </div>
      <div class="divider"></div>
      <div class="beian">
        <img src="/image/备案图标.png" alt="公网安备案" class="beian-img" />
        <span
          @click="
            redirectToExternalLink(
              'https://beian.mps.gov.cn/#/query/webSearch?code=44070502000670'
            )
          "
          >{{ ANI ?? WEB_NAME }}</span
        >
      </div>
      <div class="beian">
        <span
          @click="
            redirectToExternalLink(
              'https://beian.miit.gov.cn/#/Integrated/index'
            )
          "
          >{{ ICP ?? AUTHOR }}</span
        >
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onBeforeUnmount, computed } from 'vue'
import { useRoute } from 'vue-router'
import SvgIcon from '@/components/SvgIcon.vue'

const BLOG_NAME = import.meta.env.VITE_BLOG_NAME
const WEB_NAME = import.meta.env.VITE_WEB_NAME
const AUTHOR = import.meta.env.VITE_AUTHOR
const ICP = import.meta.env.VITE_WEB_ICP
const ANI = import.meta.env.VITE_WEB_ANI
const RUNNING_DATE = import.meta.env.VITE_WEB_RUNNING_DATE

const route = useRoute()
const state = ref(true)
const appRunTime = ref('')
const timer = ref(0)

const currentYear = computed(() => {
  return new Date().getFullYear()
})

onMounted(() => {
  timer.value = window.setInterval(function logname() {
    let staytimeGap = new Date().getTime() - new Date(RUNNING_DATE).getTime()
    let runningYear = Math.floor(staytimeGap / (3600 * 1000 * 24 * 365))
    let stayDay = Math.floor(staytimeGap / (3600 * 1000 * 24))
    let leave = staytimeGap % (3600 * 1000 * 24)
    let stayHour = Math.floor(leave / (3600 * 1000))
    let leave1 = leave % (3600 * 1000)
    let stayMin = Math.floor(leave1 / (60 * 1000))
    let leave2 = leave1 % (60 * 1000)
    let staySec = Math.floor(leave2 / 1000)
    if (runningYear > 0) {
      stayDay = stayDay - runningYear * 365
      appRunTime.value =
        runningYear + '年' + stayDay + '天' + stayHour + '时' + stayMin + '分'
    } else {
      appRunTime.value =
        stayDay + '天' + stayHour + '时' + stayMin + '分' + staySec + '秒'
    }
  }, 1000)
})

onBeforeUnmount(() => {
  window.clearInterval(timer.value)
})

function redirectToExternalLink(url: string) {
  window.open(url, '_blank', 'noreferrer')
}

watch(
  () => route.name,
  (newV, oldV) => {
    if (newV === 'Home') {
      state.value = true
    } else {
      state.value = false
    }
  }
)

onMounted(() => {
  //防止页面刷新，颜色被改变
  if (route.name === 'Home') {
    state.value = true
  } else {
    state.value = false
  }
})
</script>

<style scoped>
.footer-container {
  position: relative;
  min-height: 120px;
  margin-top: 50px;
  display: flex;
  flex-direction: column;
  align-items: center;
  user-select: none;
  background: linear-gradient(to bottom, #f9fafb, #f3f4f6);
  border-top: 1px solid #e5e7eb;
}

.footer-main {
  width: 90%;
  max-width: 1200px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding: 25px 0 20px;
}

.footer-left {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.logo-container {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.footer-logo {
  height: 35px;
  width: auto;
  margin-right: 10px;
}

.site-name {
  font-size: 1.3rem;
  font-weight: 700;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.footer-slogan {
  font-size: 0.85rem;
  color: #6b7280;
  margin-bottom: 12px;
}

.social-links {
  display: flex;
  gap: 12px;
}

.social-link {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6366f1;
  transition: all 0.3s ease;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
}

.social-link:hover {
  transform: translateY(-3px);
  background-color: #6366f1;
  color: white;
  box-shadow: 0 5px 15px rgba(99, 102, 241, 0.4);
}

.footer-right {
  display: flex;
  align-items: center;
}

.runtime-card {
  display: flex;
  align-items: center;
  background-color: white;
  padding: 8px 12px;
  border-radius: 8px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
}

.runtime-icon {
  margin-right: 8px;
  color: #6366f1;
}

.runtime-text {
  display: flex;
  flex-direction: column;
}

.runtime-label {
  font-size: 0.75rem;
  color: #6b7280;
}

.runtime-value {
  font-size: 0.85rem;
  font-weight: 600;
  color: #6366f1;
}

.copyright-bar {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 12px 0;
  background-color: #f3f4f6;
  border-top: 1px solid #e5e7eb;
  gap: 15px;
}

.copyright-text,
.beian {
  font-size: 0.75rem;
  color: #6b7280;
  display: flex;
  gap: 4px;

  .beian-img {
    height: 16px;
    width: auto;
  }
}

.divider {
  height: 12px;
  width: 1px;
  background-color: #d1d5db;
}

.beian {
  cursor: pointer;
  transition: color 0.3s;
}

.beian:hover {
  color: #6366f1;
}

.highlight {
  color: #6366f1;
  font-weight: 500;
}

@media (max-width: 800px) {
  .footer-main {
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 20px;
    padding: 20px 0 15px;
  }

  .footer-left,
  .footer-right {
    align-items: center;
  }

  .copyright-bar {
    flex-direction: column;
    gap: 8px;
  }

  .divider {
    display: none;
  }
}

@media (max-width: 480px) {
  .footer-main {
    width: 95%;
  }
}
</style>
