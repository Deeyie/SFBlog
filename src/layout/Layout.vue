<template>
  <Starrysky
    v-if="app.showBackground"
    :style="{ opacity: app.backgroundOpacity }" />
  <div
    :class="{
      'page-container': true,
      backgroundImage: !app.showBackground
    }">
    <!-- 加载界面 -->
    <RouterLoading v-if="!app.pageLoadingState" />
    <el-affix :offset="0">
      <div
        class="nav"
        :style="{
          background: app.navBackground,
          borderBottom:
            app.navBackground === 'transparent' ? '' : '1px solid #ccc'
        }">
        <keep-alive>
          <Navbar />
        </keep-alive>
      </div>
    </el-affix>
    <!-- 主要内容 -->
    <div class="main">
      <!-- <router-view v-slot="{ Component }">
        <keep-alive>
          <component :is="Component" />
        </keep-alive>
      </router-view> -->
      <router-view />
    </div>

    <div class="footer">
      <Footer />
    </div>
  </div>
</template>

<script setup lang="ts">
import RouterLoading from './RouterLoading.vue'
import Starrysky from './Starrysky.vue'
import Navbar from './Navbar.vue'
import Footer from './Footer.vue'
import { onBeforeMount, onBeforeUnmount, onMounted, watch } from 'vue'
import { ElMessageBox } from 'element-plus'
import { useAppStore } from '@/stores/app'
import announcements from '@/api/announcements'
import { useAuthStore } from '@/stores/auth'
import { useRoute } from 'vue-router'

const app = useAppStore()
const auth = useAuthStore()
const route = useRoute()

onBeforeMount(() => {
  auth.refreshUser()
  const firstNotice = localStorage.getItem('firstVisitNotice')
  // 检查是否已显示过首次进入公告
  if (!firstNotice) {
    showFirstNotice()
    localStorage.setItem('firstVisitNotice', 'true') // 记录公告已显示
  }

  const donotPrint = sessionStorage.getItem('donotPrint')
  if (!donotPrint) {
    const style = `
    font-size: 100px;
    font-weight: bold;
    background: linear-gradient(45deg, #663399, #87CEEB, #FF69B4);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  `
    /*#__PURE__*/
    console.log('%cSTARFINDING', style)
    sessionStorage.setItem('donotPrint', 'true')
  }
})

// 显示公告弹窗
const showFirstNotice = async () => {
  const res = await announcements.getFirstVisitNotice()
  if (res.code !== 200) {
    return
  }
  const firstNotice = res.data

  if (firstNotice != null) {
    ElMessageBox({
      title: firstNotice.title,
      message: firstNotice.content,
      showClose: false,
      customClass: 'custom-announcement', // 应用自定义类
      confirmButtonText: '我知道了',
      confirmButtonClass: 'custom-button', // 自定义按钮类
      dangerouslyUseHTMLString: true
    })
  }
}

watch(
  () => route.name,
  (newV, oldV) => {
    if (route.name == 'Hole') {
      app.navBackground = 'transparent'
      app.showNavLogo = true
      app.showNavSearch = true
      app.showNavMenu = true
      app.showBackground = true
      app.navBgTextColor = 'var(--text-color)'
    } else if (route.name == 'Welcome') {
      if (window.scrollY == 0) {
        app.navBackground = 'transparent'
        app.showNavLogo = false
        app.showNavSearch = false
        app.showNavMenu = false
        app.showBackground = true
      } else {
        app.navBackground = 'var(--bg-main-color)'
        app.showNavLogo = true
        app.showNavSearch = true
        app.showNavMenu = true
        app.showBackground = true
      }
    } else {
      app.navBackground = 'var(--bg-main-color)'
      app.showNavLogo = true
      app.showNavSearch = true
      app.showNavMenu = true
      app.showBackground = false
    }
  }
)

//页面下拉改变导航栏样式
const handleScroll = () => {
  if (route.name == 'Hole') {
    app.navBackground = 'transparent'
    app.showNavLogo = true
    app.showNavSearch = true
    app.showNavMenu = true
    app.showBackground = true
  } else if (route.name == 'Welcome') {
    if (window.scrollY == 0) {
      app.navBackground = 'transparent'
      app.showNavLogo = false
      app.showNavSearch = false
      app.showNavMenu = false
      app.showBackground = true
    } else {
      app.navBackground = 'var(--bg-main-color)'
      app.showNavLogo = true
      app.showNavSearch = true
      app.showNavMenu = true
      app.showBackground = true
    }
  } else {
    app.navBackground = 'var(--bg-main-color)'
    app.showNavLogo = true
    app.showNavSearch = true
    app.showNavMenu = true
    app.showBackground = false
  }
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  if (route.name == 'Hole') {
    app.navBackground = 'transparent'
    app.showNavLogo = true
    app.showNavSearch = true
    app.showNavMenu = true
    app.showBackground = true
  } else if (route.name == 'Welcome') {
    if (window.scrollY == 0) {
      app.navBackground = 'transparent'
      app.showNavLogo = false
      app.showNavSearch = false
      app.showNavMenu = false
      app.showBackground = true
    } else {
      app.navBackground = 'var(--bg-main-color)'
      app.showNavLogo = true
      app.showNavSearch = true
      app.showNavMenu = true
      app.showBackground = true
    }
  } else {
    app.navBackground = 'var(--bg-main-color)'
    app.showNavLogo = true
    app.showNavSearch = true
    app.showNavMenu = true
    app.showBackground = false
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.page-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.backgroundImage {
  background-image: url('/image/background.png');
  background-attachment: fixed;
  background-position: center;
  background-repeat: no-repeat;
  background-size: cover;
}

.main {
  flex: 1;
  width: 100%;
}

.nav {
  /* position: fixed; */
  top: 0;
  left: 0;
  width: 100%;
  z-index: 999;
}

.footer {
  width: 100%;
}
</style>
