export default {
    path: '/about',
    component: () => import('@/views/about/About.vue'),
    meta: { requiresAuth: false },
    name: 'About'
}