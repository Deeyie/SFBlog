import { RouteRecordRaw } from 'vue-router'

const feedbackRoutes: RouteRecordRaw = {
    path: '/feedback',
    name: 'Feedback',
    component: () => import('@/views/feedback/Feedback.vue'),
    meta: {
        title: '用户反馈',
        requiresAuth: true,
        keepAlive: false
    }
}

export default feedbackRoutes