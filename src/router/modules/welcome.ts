

export default {
  path: '',
  component: () => import('@/views/home/Welcome.vue'),
  name: 'Welcome',
  meta: { title: "欢迎来到" + import.meta.env.VITE_WEB_NAME }
}