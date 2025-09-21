import { RouteRecordRaw } from 'vue-router'

const articlesRoute: RouteRecordRaw = {
    path: '/articles',
    component: () => import('@/views/article/Views.vue'),
    meta: { title: "文章", requiresAuth: false },
    name: 'Articles',
    children: [{
        path: '',
        component: () => import('@/views/article/ShowArticles.vue'),
        meta: { requiresAuth: false },
        name: 'ArticleList',
    },
    {
        path: 'views',
        component: () => import('@/views/article/children/ArticleRead.vue'),
        meta: { requiresAuth: true },
        name: 'ArticleRead'
    }
    ]
}

export default articlesRoute


