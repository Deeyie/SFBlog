import type { RouteRecordRaw } from 'vue-router'

export default {
    path: '/discovery',
    component: () => import('@/views/discovery/Views.vue'),
    redirect: '/discovery/search',
    meta: {
        title: '发现',
        icon: 'icon-faxian'
    },
    name: 'Discovery',
    children: [
        // {
        //     path: 'hole',
        //     component: () => import('@/views/discovery/children/Hole.vue'),
        //     meta: {
        //         title: '心情树洞',
        //         icon: 'icon-xinlishudong'
        //     },
        //     name: 'Hole'
        // },
        {
            path: 'search',
            name: 'SearchResults',
            component: () => import('@/views/discovery/children/SearchResults.vue'),
            meta: {
                title: '搜索',
                icon: 'icon-sousuo'
            }
        },
        {
            path: 'lesson',
            name: 'LessonPush',
            component: () => import('@/views/discovery/children/LessonPush.vue'),
            meta: {
                title: '推送课程',
                icon: 'icon-xueqikebiao'
            }
        },
        {
            path: 'whatif',
            name: 'ButtonGame',
            component: () => import('@/views/discovery/children/ButtonGame.vue'),
            meta: {
                title: '假如我有一个按钮',
                icon: 'icon-anniu1'
            }
        }
    ]
} as RouteRecordRaw