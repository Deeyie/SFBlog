export default {
    path: '/notes',
    component: () => import('@/views/note/Views.vue'),
    meta: { requiresAuth: false },
    name: 'Notes',
    children: [
        {
            path: '',
            component: () => import('@/views/note/ShowNotes.vue'),
            meta: { requiresAuth: false },
            name: 'NoteList',
        },
        // {
        //     path: 'chat',
        //     component: () => import('@/views/note/children/Chat.vue'),
        //     meta: { requiresAuth: true },
        //     name: 'Chat',
        // }
    ]
}