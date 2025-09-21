export default {
    path: '/album',
    component: () => import('@/views/album/Views.vue'),
    meta: { requiresAuth: false },
    children: [
        {
            path: '',
            component: () => import('@/views/album/ShowAlbum.vue'),
            meta: { requiresAuth: false },
            name: 'Album',
        },
        {
            path: 'views',
            component: () => import('@/views/album/children/ViewAlbum.vue'),
            meta: { requiresAuth: true },
            name: 'ViewAlbum'
        }
    ]
}