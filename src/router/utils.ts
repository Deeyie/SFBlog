import {
  type RouterHistory,
  type RouteRecordRaw,
  type RouteComponent,
  createWebHistory,
  createWebHashHistory
} from "vue-router";
import { router } from "./index";
import { isProxy, toRaw } from "vue";
import { useTimeoutFn } from "@vueuse/core";
import {
  isString,
  cloneDeep,
  isAllEmpty,
  intersection,
} from "@/utils";
import { buildHierarchyTree } from "@/utils/tree";
import { useAuthStore } from "@/stores/auth";
// 导入布局中的 iframe 组件
// const IFrame = () => import("@/layout/frame.vue");
// 使用 Vite 的全局导入功能，导入所有视图组件
// https://cn.vitejs.dev/guide/features.html#glob-import
const modulesRoutes = import.meta.glob("/src/views/**/*.{vue,tsx}");

// 动态路由，从 API 获取异步路由
// import { getAsyncRoutes } from "@/api/routes";

/**
 * 判断路由信息是否需要自动生成 rank 值
 * @param routeInfo - 路由信息对象
 * @returns 如果需要自动生成 rank 值则返回 true，否则返回 false
 */
function handRank(routeInfo: any) {
  const { name, path, parentId, meta } = routeInfo;
  return isAllEmpty(parentId)
    ? isAllEmpty(meta?.rank) ||
      (meta?.rank === 0 && name !== "Home" && path !== "/")
      ? true
      : false
    : false;
}

/**
 * 按照路由中 meta 下的 rank 等级升序来排序路由
 * 当 rank 不存在时，根据顺序自动创建，首页路由永远在第一位
 * @param arr - 路由数组
 * @returns 排序后的路由数组
 */
function ascending(arr: any[]) {
  arr.forEach((v, index) => {
    // 当 rank 不存在时，根据顺序自动创建，首页路由永远在第一位
    if (handRank(v)) v.meta.rank = index + 2;
  });
  return arr.sort(
    (a: { meta: { rank: number } }, b: { meta: { rank: number } }) => {
      return a?.meta.rank - b?.meta.rank;
    }
  );
}

/**
 * 过滤 meta 中 showLink 为 false 的菜单
 * @param data - 路由组件数组
 * @returns 过滤后的路由组件数组
 */
function filterTree(data: RouteComponent[]) {
  const newTree = cloneDeep(data).filter(
    (v: { meta: { showLink: boolean } }) => v.meta?.showLink !== false
  );
  newTree.forEach(
    (v: { children }) => v.children && (v.children = filterTree(v.children))
  );
  return newTree;
}

/**
 * 过滤 children 长度为 0 的的目录
 * 当目录下没有菜单时，会过滤此目录，目录没有赋予 roles 权限，当目录下只要有一个菜单有显示权限，那么此目录就会显示
 * @param data - 路由组件数组
 * @returns 过滤后的路由组件数组
 */
function filterChildrenTree(data: RouteComponent[]) {
  const newTree = cloneDeep(data).filter((v: any) => v?.children?.length !== 0);
  newTree.forEach(
    (v: { children }) => v.children && (v.children = filterTree(v.children))
  );
  return newTree;
}

/**
 * 判断两个数组彼此是否存在相同值
 * @param a - 数组 A
 * @param b - 数组 B
 * @returns 如果存在相同值则返回 true，否则返回 false
 */
function isOneOfArray(a: Array<string>, b: Array<string>) {
  return Array.isArray(a) && Array.isArray(b)
    ? intersection(a, b).length > 0
      ? true
      : false
    : true;
}

/**
 * 从 localStorage 里取出当前登录用户的角色 roles，过滤无权限的菜单
 * @param data - 路由组件数组
 * @returns 过滤后的路由组件数组
 */
function filterNoPermissionTree(data: RouteComponent[]) {
  const currentRoles = useAuthStore().user?.roles ?? [];
  const newTree = cloneDeep(data).filter((v: any) =>
    isOneOfArray(v.meta?.roles, currentRoles)
  );
  newTree.forEach(
    (v: any) => v.children && (v.children = filterNoPermissionTree(v.children))
  );
  return filterChildrenTree(newTree);
}

/**
 * 通过指定 `key` 获取父级路径集合，默认 `key` 为 `path`
 * @param value - 要查找的值
 * @param routes - 路由记录数组
 * @param key - 查找的键，默认为 "path"
 * @returns 父级路径集合
 */
function getParentPaths(value: string, routes: RouteRecordRaw[], key = "path") {
  // 深度遍历查找
  function dfs(routes: RouteRecordRaw[], value: string, parents: string[]) {
    for (let i = 0; i < routes.length; i++) {
      const item = routes[i];
      // 返回父级 path
      if (item[key] === value) return parents;
      // children 不存在或为空则不递归
      if (!item.children || !item.children.length) continue;
      // 往下查找时将当前 path 入栈
      parents.push(item.path);

      if (dfs(item.children, value, parents).length) return parents;
      // 深度遍历查找未找到时当前 path 出栈
      parents.pop();
    }
    // 未找到时返回空数组
    return [];
  }

  return dfs(routes, value, []);
}

/**
 * 查找对应 `path` 的路由信息
 * @param path - 要查找的路径
 * @param routes - 路由记录数组
 * @returns 找到的路由信息，如果未找到则返回 null
 */
function findRouteByPath(path: string, routes: RouteRecordRaw[]): RouteRecordRaw | null {
  let res = routes.find((item: { path: string }) => item.path == path);
  if (res) {
    return isProxy(res) ? toRaw(res) : res;
  } else {
    for (let i = 0; i < routes.length; i++) {
      if (
        routes[i].children instanceof Array &&
        routes[i].children!.length > 0
      ) {
        res = findRouteByPath(path, routes[i].children!);
        if (res) {
          return isProxy(res) ? toRaw(res) : res;
        }
      }
    }
    return null;
  }
}

/**
 * 添加路径匹配路由，如果不存在则添加
 * 当访问不存在的路径时，重定向到 404 页面
 */
function addPathMatch() {
  if (!router.hasRoute("pathMatch")) {
    router.addRoute({
      path: "/:pathMatch(.*)",
      name: "pathMatch",
      redirect: "/error/404"
    });
  }
}

/**
 * 处理动态路由（后端返回的路由）
 * @param routeList - 后端返回的路由列表
 */
function handleAsyncRoutes(routeList: RouteRecordRaw[]) {
  if (routeList.length === 0) {
    usePermissionStoreHook().handleWholeMenus(routeList);
  } else {
    formatFlatteningRoutes(addAsyncRoutes(routeList)).map(
      (v: RouteRecordRaw) => {
        // 防止重复添加路由
        if (
          router.options.routes[0].children.findIndex(
            value => value.path === v.path
          ) !== -1
        ) {
          return;
        } else {
          // 切记将路由 push 到 routes 后还需要使用 addRoute，这样路由才能正常跳转
          router.options.routes[0].children.push(v);
          // 最终路由进行升序
          ascending(router.options.routes[0].children);
          if (!router.hasRoute(v?.name)) router.addRoute(v);
          const flattenRouters: any = router
            .getRoutes()
            .find(n => n.path === "/");
          router.addRoute(flattenRouters);
        }
      }
    );
    usePermissionStoreHook().handleWholeMenus(routeList);
  }
  if (!useMultiTagsStoreHook().getMultiTagsCache) {
    useMultiTagsStoreHook().handleTags("equal", [
      ...routerArrays,
      ...usePermissionStoreHook().flatteningRoutes.filter(
        v => v?.meta?.fixedTag
      )
    ]);
  }
  addPathMatch();
}

/**
 * 初始化路由
 * `new Promise` 写法防止在异步请求中造成无限循环
 * @returns 一个 Promise，解析为路由实例
 */
function initRouter() {
  if (getConfig()?.CachingAsyncRoutes) {
    // 开启动态路由缓存本地 localStorage
    const key = "async-routes";
    const asyncRouteList = storageLocal().getItem(key) as any;
    if (asyncRouteList && asyncRouteList?.length > 0) {
      return new Promise(resolve => {
        handleAsyncRoutes(asyncRouteList);
        resolve(router);
      });
    } else {
      return new Promise(resolve => {
        getAsyncRoutes().then(({ data }) => {
          handleAsyncRoutes(cloneDeep(data));
          storageLocal().setItem(key, data);
          resolve(router);
        });
      });
    }
  } else {
    return new Promise(resolve => {
      getAsyncRoutes().then(({ data }) => {
        handleAsyncRoutes(cloneDeep(data));
        resolve(router);
      });
    });
  }
}

/**
 * 将多级嵌套路由处理成一维数组
 * @param routesList - 传入路由
 * @returns 返回处理后的一维路由
 */
function formatFlatteningRoutes(routesList: RouteRecordRaw[]) {
  if (routesList.length === 0) return routesList;
  let hierarchyList = buildHierarchyTree(routesList);
  for (let i = 0; i < hierarchyList.length; i++) {
    if (hierarchyList[i].children) {
      hierarchyList = hierarchyList
        .slice(0, i + 1)
        .concat(hierarchyList[i].children, hierarchyList.slice(i + 1));
    }
  }
  return hierarchyList;
}

/**
 * 一维数组处理成多级嵌套数组（三级及以上的路由全部拍成二级，keep-alive 只支持到二级缓存）
 * https://github.com/pure-admin/vue-pure-admin/issues/67
 * @param routesList - 处理后的一维路由菜单数组
 * @returns 返回将一维数组重新处理成规定路由的格式
 */
function formatTwoStageRoutes(routesList: RouteRecordRaw[]) {
  if (routesList.length === 0) return routesList;
  const newRoutesList: RouteRecordRaw[] = [];
  routesList.forEach((v: RouteRecordRaw) => {
    if (v.path === "/") {
      newRoutesList.push({
        component: v.component,
        name: v.name,
        path: v.path,
        redirect: v.redirect,
        meta: v.meta,
        children: []
      });
    } else {
      newRoutesList[0]?.children!.push({ ...v });
    }
  });
  return newRoutesList;
}

/**
 * 处理缓存路由（添加、删除、刷新）
 * @param param0 - 包含路由名称的对象
 * @param mode - 操作模式，可选值为 "add", "delete", "refresh"
 */
function handleAliveRoute({ name }: { name: string }, mode?: string) {
  switch (mode) {
    case "add":
      usePermissionStoreHook().cacheOperate({
        mode: "add",
        name
      });
      break;
    case "delete":
      usePermissionStoreHook().cacheOperate({
        mode: "delete",
        name
      });
      break;
    case "refresh":
      usePermissionStoreHook().cacheOperate({
        mode: "refresh",
        name
      });
      break;
    default:
      usePermissionStoreHook().cacheOperate({
        mode: "delete",
        name
      });
      useTimeoutFn(() => {
        usePermissionStoreHook().cacheOperate({
          mode: "add",
          name
        });
      }, 100);
  }
}

/**
 * 过滤后端传来的动态路由 重新生成规范路由
 * @param arrRoutes - 后端传来的动态路由数组
 * @returns 处理后的路由数组
 */
function addAsyncRoutes(arrRoutes: Array<RouteRecordRaw>) {
  if (!arrRoutes || !arrRoutes.length) return;
  const modulesRoutesKeys = Object.keys(modulesRoutes);
  arrRoutes.forEach((v: RouteRecordRaw) => {
    // 将 backstage 属性加入 meta，标识此路由为后端返回路由
    v.meta.backstage = true;
    // 父级的 redirect 属性取值：如果子级存在且父级的 redirect 属性不存在，默认取第一个子级的 path；如果子级存在且父级的 redirect 属性存在，取存在的 redirect 属性，会覆盖默认值
    if (v?.children && v.children.length && !v.redirect) {
      v.redirect = v.children[0].path;
    }
    // 父级的 name 属性取值：如果子级存在且父级的 name 属性不存在，默认取第一个子级的 name；如果子级存在且父级的 name 属性存在，取存在的 name 属性，会覆盖默认值（注意：测试中发现父级的 name 不能和子级 name 重复，如果重复会造成重定向无效（跳转 404），所以这里给父级的 name 起名的时候后面会自动加上 `Parent`，避免重复）
    if (v?.children && v.children.length && !v.name) {
      v.name = (v.children[0].name as string) + "Parent";
    }
    if (v.meta?.frameSrc) {
      v.component = IFrame;
    } else {
      // 对后端传 component 组件路径和不传做兼容（如果后端传 component 组件路径，那么 path 可以随便写，如果不传，component 组件路径会跟 path 保持一致）
      const index = v?.component
        ? modulesRoutesKeys.findIndex(ev => ev.includes(v.component as any))
        : modulesRoutesKeys.findIndex(ev => ev.includes(v.path));
      v.component = modulesRoutes[modulesRoutesKeys[index]];
    }
    if (v?.children && v.children.length) {
      addAsyncRoutes(v.children);
    }
  });
  return arrRoutes;
}

/**
 * 获取路由历史模式
 * https://next.router.vuejs.org/zh/guide/essentials/history-mode.html
 * @param routerHistory - 路由历史模式配置字符串
 * @returns 路由历史模式实例
 */
function getHistoryMode(routerHistory: string): RouterHistory {
  // len 为 1 代表只有历史模式 为 2 代表历史模式中存在 base 参数 https://next.router.vuejs.org/zh/api/#%E5%8F%82%E6%95%B0-1
  const historyMode = routerHistory.split(",");
  const leftMode = historyMode[0];
  const rightMode = historyMode[1];
  // no param
  if (historyMode.length === 1) {
    if (leftMode === "hash") {
      return createWebHashHistory("");
    } else if (leftMode === "h5") {
      return createWebHistory("");
    }
  } // has param
  else if (historyMode.length === 2) {
    if (leftMode === "hash") {
      return createWebHashHistory(rightMode);
    } else if (leftMode === "h5") {
      return createWebHistory(rightMode);
    }
  }
  throw new Error(`不支持的路由历史模式配置: ${routerHistory}`);
}

/**
 * 获取当前页面按钮级别的权限
 * @returns 当前页面按钮级别的权限数组
 */
function getAuths(): Array<string> {
  return router.currentRoute.value.meta.auths as Array<string>;
}

/**
 * 是否有按钮级别的权限（根据路由 `meta` 中的 `auths` 字段进行判断）
 * @param value - 要检查的权限值，可以是字符串或字符串数组
 * @returns 如果有相应权限则返回 true，否则返回 false
 */
function hasAuth(value: string | Array<string>): boolean {
  if (!value) return false;
  /** 从当前路由的 `meta` 字段里获取按钮级别的所有自定义 `code` 值 */
  const metaAuths = getAuths();
  if (!metaAuths) return false;
  const isAuths = isString(value)
    ? metaAuths.includes(value)
    : isIncludeAllChildren(value, metaAuths);
  return isAuths ? true : false;
}

/**
 * 处理顶级菜单
 * 如果路由有多个子菜单且有重定向配置，则返回重定向的子菜单；否则返回第一个子菜单或原路由
 * @param route - 路由信息
 * @returns 处理后的顶级菜单路由信息
 */
function handleTopMenu(route) {
  if (route?.children && route.children.length > 1) {
    if (route.redirect) {
      return route.children.filter(cur => cur.path === route.redirect)[0];
    } else {
      return route.children[0];
    }
  } else {
    return route;
  }
}

/**
 * 获取所有菜单中的第一个菜单（顶级菜单）
 * @param tag - 是否将顶级菜单添加到标签页中，默认为 false
 * @returns 顶级菜单信息
 */
function getTopMenu(tag = false): menuType {
  const topMenu = handleTopMenu(
    usePermissionStoreHook().wholeMenus[0]?.children[0]
  );
  tag && useMultiTagsStoreHook().handleTags("push", topMenu);
  return topMenu;
}

/**
 * 导出工具函数
 */
export {
  hasAuth,
  getAuths,
  ascending,
  filterTree,
  initRouter,
  getTopMenu,
  addPathMatch,
  isOneOfArray,
  getHistoryMode,
  addAsyncRoutes,
  getParentPaths,
  findRouteByPath,
  handleAliveRoute,
  formatTwoStageRoutes,
  formatFlatteningRoutes,
  filterNoPermissionTree
};
