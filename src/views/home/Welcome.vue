<template>
  <div class="info">
    <h1>{{ WEB_NAME }}</h1>
    <div style="display: flex">
      <div id="typed" style="font-size: 24px; color: #fff"></div>
    </div>

    <!-- 添加提示文本 -->
    <div class="go-home-tip" @click="router.push('/home')">
      点击此处或键盘任意键前往主页
    </div>

    <!-- <div id="goDown" @click="goDown">
      <div class="scrolldown" style="--color: #fff">
        <div class="chevrons">
          <div class="chevrondown"></div>
          <div class="chevrondown"></div>
        </div>
      </div>
    </div> -->
  </div>

  <!-- 主体 -->
  <!-- <keep-alive>
    <Home />
  </keep-alive> -->
</template>
<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'
// import Home from './components/Home.vue'
import Typed from 'typed.js'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'

const WEB_NAME = import.meta.env.VITE_WEB_NAME
const router = useRouter()
const appStore = useAppStore()

//下拉引导
// const goDown = () => {
//   window.scrollTo({
//     top: window.innerHeight - 70,
//     behavior: 'smooth'
//   })
// }

// 打字特效
let typedInstance: Typed | null = null

const initTyped = () => {
  typedInstance = new Typed('#typed', {
    strings: ['海内存知己，天涯若比邻。', '尘无染，天无夜，吾侪受命其生辉。'], //数组：可以放多个打印内容
    typeSpeed: 300, //打印速度，单位是毫秒。
    backSpeed: 40, //回退速度，单位是毫秒。
    loop: true //是否循环播放。
  })
}

// 统一处理键盘和鼠标事件，跳转到 /home 路由
const handleAnyInput = () => {
  router.push('/home')
}

onMounted(() => {
  appStore.showAvatar = false
  initTyped()
  // 监听键盘按下事件
  window.addEventListener('keydown', handleAnyInput)
})

onBeforeUnmount(() => {
  appStore.showAvatar = true
  if (typedInstance) {
    typedInstance.destroy()
  }
  // 移除键盘事件监听
  window.removeEventListener('keydown', handleAnyInput)
})
</script>
<style scoped>
#typed {
  font-size: 24px;
  color: #fff;
  line-height: 25px;
}

.info {
  user-select: none;
  display: flex;
  height: calc(100vh - 150px);
  align-items: center;
  justify-content: center;
  flex-direction: column;
  color: #fff;
  font-size: 20px;
  position: relative;
}

.info span {
  font-size: 23px;
}

/* 添加提示文本样式 */
.go-home-tip {
  font-size: 18px;
  color: #fff;
  margin-top: 20px;
  opacity: 0.8;
  cursor: pointer;
  /* 添加动画效果，让提示文本闪烁 */
  animation: blink 1.5s infinite;
}

@keyframes blink {
  0% {
    opacity: 0.8;
  }
  50% {
    opacity: 0.3;
  }
  100% {
    opacity: 0.8;
  }
}

/* ----------下拉引导------------- */
#goDown {
  position: absolute;
  bottom: 10px;
}
.scrolldown {
  --color: white;
  --sizeX: 30px;
  --sizeY: 50px;
  position: relative;
  width: var(--sizeX);
  height: var(--sizeY);
  margin-left: calc(var(--sizeX) / 2 * -1);
  border: calc(var(--sizeX) / 10) solid rgba(255, 255, 255, 1);
  border-radius: 50px;
  box-sizing: border-box;
  margin-bottom: 16px;
  cursor: pointer;
}

.scrolldown::before {
  content: '';
  position: absolute;
  bottom: 30px;
  left: 50%;
  width: 6px;
  height: 6px;
  margin-left: -3px;
  background-color: var(--color);
  border-radius: 100%;
  animation: scrolldown-anim 2s infinite;
  box-sizing: border-box;
  box-shadow: 0px -5px 3px 1px #2a547066;
}

@keyframes scrolldown-anim {
  0% {
    opacity: 0;
    height: 6px;
  }

  40% {
    opacity: 1;
    height: 10px;
  }

  80% {
    transform: translate(0, 20px);
    height: 10px;
    opacity: 0;
  }

  100% {
    height: 3px;
    opacity: 0;
  }
}

.chevrons {
  padding: 6px 0 0 0;
  margin-left: -3px;
  margin-top: 48px;
  width: 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.chevrondown {
  margin-top: -6px;
  position: relative;
  border: solid var(--color);
  border-width: 0 3px 3px 0;
  display: inline-block;
  width: 10px;
  height: 10px;
  transform: rotate(45deg);
}

.chevrondown:nth-child(odd) {
  animation: pulse54012 500ms ease infinite alternate;
}

.chevrondown:nth-child(even) {
  animation: pulse54012 500ms ease infinite alternate 250ms;
}

@keyframes pulse54012 {
  from {
    opacity: 0;
  }

  to {
    opacity: 0.5;
  }
}
/* ----------下拉引导end------------- */
</style>
