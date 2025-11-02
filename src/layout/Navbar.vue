<template>
  <el-row class="containter">
    <el-col :span="2">
      <div class="home">
        <div v-show="app.showNavLogo" @click="goHome">
          <el-image class="logo" :src="Logo"> </el-image>
          <div>
            <SvgIcon icon="icon-zhuye" />
          </div>
        </div>
      </div>
    </el-col>

    <el-col :span="7">
      <transition name="move-right">
        <div class="search-bar" v-show="app.showNavSearch" ref="searchBarRef">
          <div
            class="searchInput_wrapper"
            :class="{ focused: isSearchFocused }">
            <el-input
              class="searchInput"
              placeholder="搜索文章"
              clearable
              v-model="searchValue"
              @input="searchArticle"
              @keyup.enter="search(searchValue)"
              @focus="handleSearchFocus"
              ref="searchInputRef">
            </el-input>
            <el-button class="searchInput_button" @click="search(searchValue)">
              <SvgIcon icon="icon-sousuo" />
            </el-button>
          </div>

          <!-- 搜索结果和历史记录的下拉框 -->
          <div class="search-dropdown" v-show="isSearchFocused">
            <!-- 搜索结果部分 -->
            <div class="search-result-section" v-if="searchResult.length > 0">
              <div class="search-section-header">
                <span>搜索结果</span>
              </div>
              <div class="search-result-list">
                <div
                  class="search-item"
                  v-for="item in searchResult"
                  :key="item.id"
                  @click="viewContent(item)">
                  <span class="search-icon">
                    <SvgIcon icon="icon-sousuo" />
                  </span>
                  <span class="search-text">{{ item.title }}</span>
                </div>
                <div class="search-more" @click="search(searchValue)">
                  查看更多 "{{ searchValue }}" 的搜索结果
                </div>
              </div>
            </div>

            <!-- 搜索历史部分 -->
            <div
              class="search-history-section"
              v-if="cache.searchHistory.length > 0 && searchValue == ''">
              <div class="search-section-header">
                <span>搜索历史</span>
                <span class="clear-history" @click.stop="clearSearchHistory"
                  >清空</span
                >
              </div>
              <div class="search-history-list">
                <div
                  v-for="(item, index) in displayedHistory"
                  :key="index"
                  class="history-item"
                  @click.stop="useHistoryItem(item)">
                  <span class="history-text">{{ item }}</span>
                </div>
              </div>
              <div
                class="search-more"
                v-if="cache.searchHistory.length > 5 && !isHistoryExpanded"
                @click.stop="expandHistory">
                展开更多 <i class="el-icon-arrow-down"></i>
              </div>
            </div>

            <!-- 热搜榜部分 -->
            <!-- && (!searchHistory.length || isHistoryExpanded) -->
            <div
              class="search-hot-section"
              v-if="!searchValue && hotSearches.length > 0">
              <div class="search-section-header">
                <span>热搜榜</span>
              </div>
              <div class="hot-search-list">
                <div
                  v-for="(item, index) in hotSearches"
                  :key="index"
                  class="hot-item"
                  @click.stop="useHistoryItem(item.keyword)">
                  <span class="hot-rank" :class="{ 'top-rank': index < 3 }">{{
                    index + 1
                  }}</span>
                  <span class="hot-text">{{ item.keyword }}</span>
                  <span
                    :class="[
                      'hot-tag',
                      item.type === '热' ? 'hot-tag' : 'new-tag'
                    ]"
                    v-if="item.type"
                    >{{ item.type }}</span
                  >
                </div>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </el-col>
    <el-col :span="9">
      <div class="navigation-bar">
        <transition name="move-up">
          <ul class="menus" v-show="app.showNavMenu">
            <li>
              <router-link to="/articles">
                <SvgIcon icon="icon-wenzhang" />
                <span>文章</span>
              </router-link>
            </li>
            <li>
              <router-link to="/album">
                <SvgIcon icon="icon-xiangce" />
                <span>相册</span>
              </router-link>
            </li>
            <li>
              <router-link to="/videos">
                <SvgIcon icon="icon-shipin4" />
                <span>视频</span>
              </router-link>
            </li>
            <li>
              <router-link to="/notes">
                <SvgIcon icon="icon-shuoshuo" />
                <span>云笺</span>
              </router-link>
            </li>
            <li class="discovery-item">
              <router-link to="/discovery">
                <SvgIcon icon="icon-faxian" />
                <span>发现</span>
                <ul class="menus-child slide-up-my">
                  <!-- <li>
                    <router-link to="/discovery/hole">
                      <SvgIcon icon="icon-xinlishudong" />
                      <span>树洞</span>
                    </router-link>
                  </li> -->
                  <li>
                    <router-link to="/discovery/lesson">
                      <SvgIcon icon="icon-xueqikebiao" />
                      <span>课程推送</span>
                    </router-link>
                  </li>
                  <li>
                    <router-link to="/discovery/whatif">
                      <SvgIcon icon="icon-anniu1" />
                      <span>假如</span>
                    </router-link>
                  </li>
                </ul>
              </router-link>
            </li>
          </ul>
        </transition>
      </div>
    </el-col>
    <el-col :span="2">
      <div v-show="app.showNavWeather">
        <!-- 这里放天气插件 -->
      </div>
    </el-col>
    <el-col :span="1">
      <el-tooltip
        class="box-item"
        effect="light"
        :content="
          app.showCustomScrollbar ? '隐藏右侧滚动条' : '显示右侧滚动条'
        ">
        <span style="cursor: pointer" @click="toggleScrollbar">
          <SvgIcon
            style="fill: #00aeec"
            icon="icon-a-shapeeyesclosepressedfalse"
            v-show="!app.showCustomScrollbar" />
          <SvgIcon
            style="fill: #fb7299"
            icon="icon-a-shapeeyesopenpressedfalse"
            v-show="app.showCustomScrollbar" />
        </span>
      </el-tooltip>
    </el-col>
    <el-col :span="1">
      <div class="music">
        <svg class="icon" aria-hidden="true">
          <use xlink:href="#icon-vynil"></use>
        </svg>
        <div class="music-box"></div>
      </div>
    </el-col>

    <el-col :span="2">
      <div class="login-button" v-if="!auth.loginState && app.showAvatar">
        <div @click="openLoginDialog"><span>登 录</span></div>
      </div>

      <!-- 用户信息 -->
      <div
        class="user-info"
        v-if="auth.loginState && app.showAvatar && auth.user">
        <el-dropdown @command="userClick" trigger="click">
          <div class="avatar-preview-wrap">
            <div class="avatar-bg-anim"></div>
            <div class="avatar-icon">
              <SvgIcon icon="icon-user" size="28" />
            </div>
            <div class="avatar-preview">
              <el-image :src="auth.user?.avatar" alt="当前头像">
                <template #error>
                  <el-image src="/image/default.png" alt="默认头像" />
                </template>
              </el-image>
            </div>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="personal">个人中心</el-dropdown-item>
              <div v-if="auth.user.rolesId === 1">
                <el-dropdown-item command="admin">后台 </el-dropdown-item>
              </div>
              <el-dropdown-item command="feedback">反馈问题</el-dropdown-item>
              <el-dropdown-item command="exit">退出</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-col>
  </el-row>

  <!-- 登录组件 -->
  <template v-if="!auth.loginState">
    <el-dialog class="star-dialog" v-model="app.showLoginForm">
      <template #default>
        <Verify />
      </template>
    </el-dialog>
  </template>

  <div class="mobile-menu" @click="app.showMobileNav = !app.showMobileNav">
    <SvgIcon icon="icon-liebiao1" />
  </div>
  <!-- 移动端导航栏抽屉 -->
  <el-drawer
    direction="ltr"
    :close-on-click-modal="false"
    :model-value="app.showMobileNav"
    size="50%"
    @close="app.showMobileNav = false">
    <ul class="mobile-box">
      <li class="mobile-option" @click="goHome">
        <SvgIcon icon="icon-a-shapehomepressedfalse" />
        &nbsp;&nbsp;首页
      </li>
      <li class="mobile-option" @click="goPage('articles')">
        <SvgIcon icon="icon-wenzhang" />
        &nbsp;&nbsp;文章
      </li>
      <li class="mobile-option" @click="goPage('about')">
        <SvgIcon icon="icon-bangzhuguanyuwomen" />
        &nbsp;&nbsp;关于
      </li>
      <li>
        <p>发现</p>
        <div class="mobile-option" @click="goPage('notes')">
          <SvgIcon icon="icon-shuoshuo" />
          &nbsp;&nbsp;云笺
        </div>
        <div class="mobile-option" @click="goPage('album')">
          <SvgIcon icon="icon-xiangce" />
          &nbsp;&nbsp;相册
        </div>
        <div class="mobile-option" @click="goPage('videos')">
          <SvgIcon icon="icon-shipin4" />
          &nbsp;&nbsp;视频
        </div>
      </li>
    </ul>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Verify from './Verify.vue'
import { ElNotification } from 'element-plus'
import { debounce } from 'lodash'
import articlesService, { ArticlePageRequest } from '@/api/articles'
import { Article } from '@/types'
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import { useCacheStore } from '@/stores/cache'
import SvgIcon from '@/components/SvgIcon.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const app = useAppStore()
const cache = useCacheStore()
const Logo = import.meta.env.VITE_LOGO_URL
const searchValue = ref('')
const searchResult = ref<Article[]>([])
const showSearchHistory = ref(false)
const isSearchFocused = ref(false)
const searchBarRef = ref<HTMLElement | null>(null)
const searchInputRef = ref<HTMLElement | null>(null)
const isHistoryExpanded = ref(false)

// 点击外部关闭搜索框
const handleClickOutside = (event: MouseEvent) => {
  // 检查是否点击了清除按钮
  const target = event.target as HTMLElement
  if (
    target.classList.contains('el-input__clear') ||
    target.closest('.el-input__clear')
  ) {
    // 如果点击的是清除按钮，不关闭搜索框
    return
  }

  if (
    searchBarRef.value &&
    !searchBarRef.value.contains(event.target as Node)
  ) {
    isSearchFocused.value = false
    isHistoryExpanded.value = false
  }
}

const handleSearchFocus = () => {
  isSearchFocused.value = true
  // 绑定点击外部关闭事件
  document.addEventListener('click', handleClickOutside)
}

const handleSearchBlur = () => {
  // 延迟隐藏，以便点击历史记录项
  setTimeout(() => {
    isSearchFocused.value = false
  }, 200)
}

const clearSearchHistory = () => {
  cache.searchHistory = []
}

const useHistoryItem = (item: string) => {
  searchValue.value = item
  search(item)
  isHistoryExpanded.value = false
}

const toggleScrollbar = () => {
  app.showCustomScrollbar = !app.showCustomScrollbar

  if (app.showCustomScrollbar) {
    document.body.classList.remove('hide-scrollbar')
  } else {
    document.body.classList.add('hide-scrollbar')
  }
}

// --------------------------------------------搜索
const search = (val: string) => {
  if (val == '') {
    return
  } else {
    // 保存搜索历史到localStorage
    saveSearchHistory(val)

    router.push({
      name: 'SearchResults',
      query: { q: val }
    })
  }
}

// 保存搜索历史
const saveSearchHistory = (keyword: string) => {
  const history = cache.searchHistory

  // 如果关键词已存在，先移除它
  const index = history.indexOf(keyword)
  if (index > -1) {
    history.splice(index, 1)
  }

  // 将新的关键词添加到历史的开头
  history.unshift(keyword)

  // 限制历史记录数量，保留最近的20条
  if (history.length > 20) {
    cache.searchHistory = history.slice(0, 20)
    return
  }
  cache.searchHistory = history
}

const searchArticle = debounce((val: string) => {
  if (val) {
    getArticleList({
      title: val,
      page: 1,
      pageSize: 5
    })
  } else {
    searchResult.value = []
  }
}, 300)

const getArticleList = async (params: ArticlePageRequest) => {
  const res = await articlesService.getList(params)
  if (res.code === 200) {
    searchResult.value = res.data.rows
  }
}

const viewContent = (item: Article) => {
  router.push({ name: 'ArticleRead', query: { id: item.id } })
  searchValue.value = ''
  searchResult.value = []
}

// -----------------------------切换页面调整导航栏中样式-------------------

onMounted(() => {
  if (auth.loginState) auth.refreshUser()
})

onBeforeUnmount(() => {
  // 移除点击外部关闭的事件监听
  document.removeEventListener('click', handleClickOutside)
})

// ------------------------------切换页面调整导航栏中和页脚样式end-------------------

//logo点击前往首页
function goHome() {
  router.push('/')
  app.showMobileNav = false
}

//导航至页面
function goPage(name: string) {
  router.push(`/${name}`)
  app.showMobileNav = false
}

// ------------------登录START---------------------------------
function openLoginDialog() {
  app.showLoginForm = !app.showLoginForm
}

function userClick(name: string) {
  if (name == 'exit') {
    auth.logout()
    ElNotification({
      title: '退出成功',
      message: '当前账号已退出！',
      type: 'success',
      offset: 100
    })
  } else if (name == 'admin') {
    //跳转后台
    let routeUrl = router.resolve({
      // path: "/Admin",
      name: 'Admin'
    })
    window.open(routeUrl.href, '_blank')
  } else if (name == 'personal') {
    router.push({ name: 'Personal' })
  } else if (name == 'feedback') {
    router.push({ name: 'Feedback' })
  }
}
// ------------------登录END---------------------------------

const hotSearches = ref([])

const displayedHistory = computed(() => {
  if (isHistoryExpanded.value) {
    return cache.searchHistory
  } else {
    return cache.searchHistory.slice(0, 5)
  }
})

const expandHistory = () => {
  isHistoryExpanded.value = true
}
</script>

<style scoped>
* {
  user-select: none;
}

.mobile-menu {
  position: absolute;
  cursor: pointer;
  top: 13px;
  left: 90%;
  display: none;
}

.header {
  display: flex;
  align-items: center;
  height: 70px;
  color: var(--text-main-color);
}

.containter {
  display: flex;
  align-items: center;
  height: 70px;
}

.home {
  width: 100%;
  display: flex;
  justify-content: center;
}

.home > div {
  cursor: pointer;
  width: 60px;
  height: 60px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  transition: 0.5s ease;
}

.home > div:hover {
  background-color: var(--bg-hover-color);
}

.home > div:hover > div:first-child {
  display: none;
}

.home > div:hover > div:nth-child(2) > svg {
  display: block;
}

.home > div > div > svg {
  display: none;
  fill: var(--bg-main-color);
}

/* --------------搜索对话框-------------------- */

.search-bar {
  width: 100%;
  position: relative;
}

.searchInput_wrapper {
  display: flex;
  align-items: center;
  width: 85%;
  height: 45px;
  padding: 0 35px 0 5px;
  background-color: #f1f2f3;
  border-radius: 8px;
  border: #f1f2f3 solid 1px;
  transition: all 0.3s ease;
  position: relative;
  z-index: 1001;
}

.searchInput_wrapper:hover {
  background-color: #fff;
}

.searchInput_wrapper.focused {
  background-color: #fff;
  border-bottom: transparent;
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}

.searchInput {
  position: relative;
  width: 100%;
}

:deep(.searchInput > div) {
  background-color: #f1f2f3 !important;
  box-shadow: none;
}

:deep(.searchInput_wrapper:hover .searchInput > div) {
  background-color: transparent !important;
}

:deep(.searchInput_wrapper.focused .searchInput > div) {
  background-color: #f1f2f3 !important;
}

.searchInput_button {
  position: absolute;
  background-color: transparent;
  border: 0;
  right: 1%;
  padding: 0;
}

.searchInput_button:hover {
  background-color: #f1f2f3;
}

.searchInput_button > span > svg {
  width: 2em;
  height: 2em;
  fill: #9499a0;
}

/* 搜索结果和历史记录的下拉框 */
.search-dropdown {
  position: absolute;
  width: calc(85% + 40px);
  background-color: white;
  border: #f1f2f3 solid 1px;
  border-top: 0;
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  overflow: hidden;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  max-height: 500px;
  overflow-y: auto;
}

.search-section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  border-bottom: 1px solid #f1f2f3;
  color: #99a2aa;
  font-size: 14px;
}

.clear-history {
  cursor: pointer;
  color: #99a2aa;
  font-size: 14px;
}

.clear-history:hover {
  color: #00a1d6;
}

.search-result-list,
.hot-search-list {
  padding: 8px 0;
}

.search-history-list {
  display: flex;
  justify-content: flex-start;
  flex-wrap: wrap;
  margin: 10px 0;
}

.search-item,
.history-item,
.hot-item {
  padding: 8px 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  color: #222;
  font-size: 14px;
}

.search-item:hover,
.history-item:hover,
.hot-item:hover {
  background-color: #f6f7f8;
}

.search-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 8px;
  color: #99a2aa;
}

.search-icon svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

.search-text,
.history-text,
.hot-text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.search-more {
  padding: 8px 16px;
  text-align: center;
  color: #00a1d6;
  cursor: pointer;
  border-top: 1px solid #f1f2f3;
  font-size: 14px;
}

.search-more:hover {
  background-color: #f6f7f8;
}

/* 热搜榜样式 */
.hot-item {
  position: relative;
  padding-right: 60px;
}

.hot-rank {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  font-weight: bold;
  color: #99a2aa;
}

.top-rank {
  color: #ff6699;
}

.hot-tag,
.new-tag {
  position: absolute;
  right: 16px;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1;
}

.hot-tag {
  background-color: #ff6699;
  color: white;
}

.new-tag {
  background-color: #00a1d6;
  color: white;
}

.navigation-bar {
  width: 100%;
}

.logo {
  height: 40px;
  cursor: pointer;
  min-width: 40px;
}

.search {
  width: 100%;
}

/* 导航栏start */
.menus {
  display: flex;
  margin: 0;
  padding: 0;
  justify-content: space-around;
  width: 100%;
  height: 70px;
  font-size: var(--text-size-nav);
  font-weight: bold;
  letter-spacing: 5px;
}

.menus > li {
  display: flex;
  position: relative;
  line-height: 40px;
  align-items: center;
}

.menus > li > a {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 0 10px;
  height: fit-content;
  border-radius: var(--border-radius-nav);
  transition: all 0.3s ease;
}

.menus > li > a > span {
  padding: 0 0 0 5px;
}

.menus > li > a:hover {
  background-color: var(--bg-hover-color);
  color: var(--text-color) !important;
}

.menus > li > a.actived {
  background-color: var(--bg-active-color);
  color: var(--text-color) !important;
}

.discovery-item {
  position: relative;
}

.menus-child {
  display: none;
  position: absolute;
  top: 70px;
  left: 50%;
  transform: translateX(-50%);
  width: auto;
  min-width: 100%;
  padding: 0;
  border-radius: 30px;
  background-color: rgba(255, 255, 255, 0.9);
  color: var(--text-main-color);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  cursor: default;
  overflow: hidden;
  white-space: nowrap;
  z-index: 1000;
}

.menus li:hover .menus-child {
  display: flex;
  justify-content: flex-start;
}

.menus-child li {
  padding: 0;
  flex-shrink: 0;
  text-align: center;
}

.menus-child li > a {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 72px;
  padding: 0 20px;
  cursor: pointer;
  color: var(--text-main-color);
  transition: all 0.3s ease;
  white-space: nowrap;
}

.menus-child li > a > span {
  padding: 0 0 0 5px;
}

.menus-child li > a:hover {
  background-color: rgba(0, 174, 236, 0.5);
}

.menus-child li > a.actived {
  background-color: rgba(0, 174, 236, 0.1);
}

@keyframes slide-up-my {
  0% {
    transform: translate(-50%, 10px);
    opacity: 0;
  }

  100% {
    transform: translate(-50%, 0);
    opacity: 1;
  }
}

.slide-up-my {
  animation: slide-up-my 0.3s ease both;
}

.mobile-nav-bar {
  position: absolute;
  margin-top: 2%;
  margin-left: 2%;
  display: none;
}

/* 导航栏end */
.music {
  position: relative;
  width: fit-content;
  display: flex;
  justify-content: center;
  align-items: center;
}

.music svg {
  width: 45px;
  height: 45px;
  animation: rotate 10s linear infinite;
}

.music:hover svg {
  animation-play-state: paused;
  fill: var(--text-hover-color);
}

.music:hover .music-box {
  display: block;
}

.music-box {
  position: absolute;
  top: 70px;
  left: -90px;
  display: none;
  transition: 0.5s ease;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.login {
  width: 100%;
  display: flex;
  flex-direction: row-reverse;
  position: absolute;
  right: 90px;
  top: 90px;
}

.login-button {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-button div {
  width: 100px;
  height: 40px;
  border-radius: var(--border-radius);
  border: #00aeec solid 2px;
  text-align: center;
  line-height: 40px;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
}

.login-button div:hover span {
  font-size: 24px;
}

.login-button > div > span {
  background-image: linear-gradient(
    45deg,
    #00aeec 0%,
    #fb7299 50%,
    #00aeec 100%
  );
  background-size: 200% 200%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  /* 添加动画 */
  animation: gradientAnimation 3s ease infinite;
  transition: all 0.3s ease;
}

/* 定义渐变动画 */
@keyframes gradientAnimation {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}
/* ----------移动端导航栏-------------- */
.mobile-box li {
  font-size: var(--text-size-title);
  margin-bottom: 20px;
}

.mobile-box p {
  margin-top: 30px;
}

.mobile-option {
  background-color: var(--text-color);
  border: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--border-radius);
  padding: 5px 0;
  color: var(--text-main-color);
  cursor: pointer;
  margin-top: 5px;
}

.iconfont {
  cursor: pointer;
}

.user-info {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 60px;
  overflow: hidden;
}

.avatar-preview-wrap {
  position: relative;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  cursor: pointer;
}

.avatar-bg-anim {
  position: absolute;
  width: 300%;
  height: 300%;
  top: -100%;
  left: -100%;
  background: linear-gradient(
    45deg,
    rgba(131, 58, 180, 0.3) 0%,
    rgba(253, 29, 29, 0.3) 50%,
    rgba(252, 176, 69, 0.3) 100%
  );
  animation: rotate 10s linear infinite;
  z-index: 1;
}

.avatar-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
  opacity: 0.7;
}

.avatar-preview {
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  bottom: 4px;
  border-radius: 50%;
  overflow: hidden;
  z-index: 3;
  background: #fff;
}

@media (max-width: 1360px) {
  .menus li span {
    display: none;
  }
}

@media (max-width: 900px) {
  .notification {
    display: none !important;
  }

  .mobile-menu {
    display: block;
  }

  .home {
    margin-left: 50%;
  }

  .search-bar {
    display: none !important;
  }

  .navigation-bar {
    display: none !important;
  }

  .music {
    display: none !important;
  }

  .user-info {
    display: none;
  }

  .login-button {
    position: absolute;
    right: 50%;
    top: 13px;
  }
}

.move-up-enter-active,
.move-up-leave-active {
  transition: all 0.3s ease;
}
.move-up-enter-from,
.move-up-leave-to {
  transform: translateY(-20px);
  opacity: 0;
}

.move-right-enter-active,
.move-right-leave-active {
  transition: all 0.3s ease;
}
.move-right-enter-from,
.move-right-leave-to {
  transform: translateX(-20px);
  opacity: 0;
}

.search-history {
  position: absolute;
  width: calc(85% + 40px);
  background-color: var(--bg-main-color);
  border: #f1f2f3 solid 1px;
  border-top: 0;
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  padding: 8px 0;
  box-shadow: 5px 0 5px -5px rgba(0, 0, 0, 0.3),
    /* 右侧阴影 */ 0 5px 5px -5px rgba(0, 0, 0, 0.3),
    /* 下侧阴影 */ -5px 0 5px -5px rgba(0, 0, 0, 0.3); /* 左侧阴影 */
  z-index: 1000;
}

.search-history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 5px 10px;
  border-bottom: 1px solid #eee;
  margin-bottom: 5px;
}

.search-history-header span {
  font-size: 14px;
  color: var(--text-secondary-color);
}

.search-history-list {
  max-height: 300px;
  overflow-y: auto;
  padding: 0 10px;
}

.history-item {
  padding: 6px 10px;
  cursor: pointer;
  font-size: 14px;
  border-radius: 4px;
  margin-bottom: 5px;
}

.history-item:hover {
  /* background-color: var(--bg-hover-color); */
  color: #00a1d6;
}
</style>
