import { createApp } from 'vue'
import './assets/css/style.css'
import '@/assets/css/verify.css'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import router from './router'
import { createPinia, PiniaPluginContext } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'


const app = createApp(App)

const piniaStore = createPinia()
piniaStore.use((context: PiniaPluginContext) => {
  const initialState = JSON.parse(JSON.stringify(context.store.$state));

  context.store.$reset = () => {
    context.store.$patch(initialState);
  };
});
piniaStore.use(piniaPluginPersistedstate)
app.use(ElementPlus, {
  locale: zhCn,
})
  .use(router)
  .use(piniaStore)

app.mount('#app')

import { useAppStore } from '@/stores/app'
const appStore = useAppStore()

document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  body.classList.add('hide-scrollbar')
  // let threshold = window.innerHeight - 70;// 设定滚动多少像素后完全透明
  // 监听滚动事件
  // window.addEventListener('scroll', () => {
  //   // 滚动距离和透明度计算
  //   const scrollTop = window.scrollY || document.documentElement.scrollTop
  //   appStore.backgroundOpacity = Math.max(1 - scrollTop / threshold, 0)
  // });

  // window.addEventListener('resize', () => {
  //   threshold = window.innerHeight - 70;
  // });

});