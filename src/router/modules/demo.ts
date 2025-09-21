export default {
    path: '/demo',
    component: () => import('@/views/demo/demo.vue'),
    meta: { requiresAuth: false },
    name: 'Demo',
    children: [
        {
            path: '',
            component: () => import('@/views/demo/demo1.vue'),
            meta: { requiresAuth: false },
            name: 'Demo1',
        },
        {
            path: 'demo2',
            component: () => import('@/views/demo/demo2.vue'),
            meta: { requiresAuth: false },
            name: 'Demo2',
        },
        {
            path: 'demo3',
            component: () => import('@/views/demo/demo3.vue'),
            meta: { requiresAuth: false },
            name: 'Demo3',
        }
    ]
}