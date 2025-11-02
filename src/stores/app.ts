import { defineStore } from "pinia";
import { ref } from "vue";

export const useAppStore = defineStore("app", () => {
    const showCustomScrollbar = ref(false); // 滚动条显示
    const pageLoadingState = ref(true); // 页面加载状态 false 表示加载完成 true 表示加载中
    const showNavLogo = ref(false); // 显示导航栏logo
    const showNavWeather = ref(false); // 显示天气
    const showNavSearch = ref(false); // 显示搜索框
    const showNavMenu = ref(false); // 显示导航栏菜单
    const navBackground = ref("transparent"); // 导航栏背景
    const navBgTextColor = ref("var(--text-main-color)"); // 导航栏文字颜色
    const showMobileNav = ref(false); // 移动端导航栏
    const showLoginForm = ref(false); // 显示登录表单
    const showAvatar = ref(true); // 显示头像
    const showBackground = ref(true);
    const backgroundOpacity = ref(1);
    return {
        showCustomScrollbar,
        showNavLogo,
        showNavWeather,
        showNavSearch,
        showNavMenu,
        pageLoadingState,
        navBackground,
        navBgTextColor,
        showMobileNav,
        showLoginForm,
        showBackground,
        backgroundOpacity,
        showAvatar
    };
}, {
    persist: false
})
