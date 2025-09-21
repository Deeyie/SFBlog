
export default [
  {
    path: '/inhibit',
    component: () => import('@/views/exception/Inhibit.vue'),
    name: 'Inhibit'
  },
  {
    path: '/:pathMatch(.*)',
    component: () => import('@/views/exception/Exception.vue'),
    name: 'Exception'
  },
] satisfies Array<RouteConfigsTable>;
