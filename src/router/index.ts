//导入vue-router
import { createRouter, createWebHistory, RouteComponent, Router, RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth';
import { useAppStore } from '@/stores/app';
import NProgress from '@/utils/progress';
// 导入剩余路由配置
import remainingRouter from "./modules/remaining";
import { formatTwoStageRoutes, ascending, formatFlatteningRoutes, isOneOfArray } from './utils';
import { buildHierarchyTree } from '@/utils/tree';
import { isUrl, openLink } from '@/utils';
import { ElMessage } from 'element-plus';

// 扩展路由元信息类型
declare module 'vue-router' {
    interface RouteMeta {
        title?: string
        icon?: string
        roles?: string[]
        requiresAuth?: boolean
    }
}
/**
 * 自动导入全部静态路由，无需再手动引入！
 * 匹配 src/router/modules 目录（任何嵌套级别）中具有 .ts 扩展名的所有文件，除了 remaining.ts 文件
 * 如何匹配所有文件请看：https://github.com/mrmlnc/fast-glob#basic-syntax
 * 如何排除文件请看：https://cn.vitejs.dev/guide/features.html#negative-patterns
 */
const modules: Record<string, any> = import.meta.glob(
    ["./modules/**/*.ts", "!./modules/**/remaining.ts"],
    {
        eager: true
    }
);

/** 原始静态路由（未做任何处理） */
const routes: any[] = [];

// 遍历导入的模块，将默认导出的路由配置添加到 routes 数组中
Object.keys(modules).forEach(key => {
    routes.push(modules[key].default);
});

export const constantRoutes: RouteRecordRaw[] = [
    {
        path: "/",
        name: "Layout",
        component: () => import('@/layout/Layout.vue'),
        children: [
            ...routes
        ]
    }
]

/** 创建路由实例 */
export const router: Router = createRouter({
    // 根据环境变量配置路由历史模式
    history: createWebHistory(),
    // 合并静态路由和剩余路由
    routes: constantRoutes.concat(...(remainingRouter as any)),
    // 启用严格模式
    strict: true,
    linkActiveClass: 'actived', // 全局设置激活类名
    linkExactActiveClass: 'exact-actived',
    // 配置滚动行为
    scrollBehavior(to, from, savedPosition) {
        return new Promise(resolve => {
            if (savedPosition) {
                // 如果有保存的滚动位置，恢复到该位置
                return savedPosition;
            } else {
                if (from.meta.saveSrollTop) {
                    // 如果来源路由有保存滚动位置的标志，保存当前滚动位置
                    const top: number =
                        document.documentElement.scrollTop || document.body.scrollTop;
                    resolve({ left: 0, top });
                }
            }
        });
    }
});

/** 重置路由 */
export function resetRouter() {
    // 遍历所有路由
    router.getRoutes().forEach(route => {
        const { name, meta } = route;
        if (name && router.hasRoute(name) && meta?.backstage) {
            // 如果路由有名称、存在于路由实例中且有后台标志，移除该路由
            router.removeRoute(name);
            // 重新设置路由配置
            router.options.routes = formatTwoStageRoutes(
                formatFlatteningRoutes(
                    buildHierarchyTree(ascending(routes.flat(Infinity)))
                )
            );
        }
    });
}


// console.log(router.getRoutes())


/** 路由黑名单 */
const blackList = [""];

// 路由前置守卫
router.beforeEach((to, from, next) => {

    const auth = useAuthStore();
    // 启动进度条
    NProgress.start();
    // 判断目标路由是否为外部链接
    const externalLink = isUrl(to?.name as string);



    if (auth.user && auth.loginState) {
        // 已登录且存在多标签页和用户信息
        // 无权限跳转 403 页面
        if (to.meta?.roles && !isOneOfArray(to.meta?.roles, [auth.user?.roles])) {
            next({ path: "/error/403" });
            return
        }


        if (from?.name) {
            // name 为超链接
            if (externalLink) {
                openLink(to?.name as string);
                NProgress.done();
            } else {
                next();
            }
        } else {
            next();
        }
    } else if (to.meta?.requiresAuth && !auth.loginState) {
        // 未登录且目标路由需要登录状态
        if (to.fullPath) {
            // 存在上一级路由，返回上一级路由
            const parts = to.fullPath.split('/');
            let path;
            // 若数组长度大于 2，说明存在第一个 / 后的内容
            if (parts.length > 2) {
                path = `/${parts[1]}`;
            }
            next({ path });
            ElMessage.warning("请先登录");
            useAppStore().showLoginForm = true;

        } else {
            // 不存在上一级路由，跳转到默认首页
            ElMessage.warning("请先登录");
            useAppStore().showLoginForm = true;
            next('/home');
        }
        return
    }
    else if (!blackList.includes(to.path)) {
        next();
    } else {
        next({ path: "/inhibit" });
    }
});

// 路由后置守卫
router.afterEach(() => {
    // 结束进度条
    NProgress.done();
});



export default router