
import { RouteRecordRaw } from 'vue-router'

export default {
  path: '/home',
  component: () => import('@/views/home/components/Home.vue'),
  name: 'Home',
  meta: { title: "主页" }
}