export default {
    path: '/personal',
    component: () => import('@/views/personal/Personal.vue'),
    meta: { requiresAuth: true, title: "个人中心" },
    name: 'Personal',
    redirect: { name: 'PersonalHome' },
    children: [
        {
            path: '',
            component: () => import('@/views/personal/children/Home.vue'),
            meta: { requiresAuth: true, title: "首页" },
            name: 'PersonalHome',
        },
        {
            path: 'information',
            component: () => import('@/views/personal/children/Info.vue'),
            meta: { requiresAuth: true, title: "我的信息" },
            name: 'UserInformation',
        },
        {
            path: 'avatar',
            component: () => import('@/views/personal/children/MyAvatar.vue'),
            meta: { requiresAuth: true, title: "我的头像" },
            name: 'MyAvatar',
        },
        {
            path: 'security',
            component: () => import('@/views/personal/children/UserSecurity.vue'),
            meta: { requiresAuth: true, title: "账号安全" },
            name: 'UserSecurity',
        },
    ]
}