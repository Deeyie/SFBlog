export default {
    path: '/videos',
    component: () => import('@/views/video/Views.vue'),
    meta: { requiresAuth: false },
    children: [
        {
            path: '',
            component: () => import('@/views/video/ShowVideo.vue'),
            meta: { requiresAuth: false },
            name: 'Videos',
        },
        {
            path: 'views',
            component: () => import('@/views/video/children/ViewVideo.vue'),
            meta: { requiresAuth: true },
            name: 'ViewVideo'
        }
    ]
}