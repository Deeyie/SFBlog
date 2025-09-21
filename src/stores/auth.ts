import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { ResponseResult, User } from "@/types";
import Cookies from "js-cookie";
import usersService, { SaToken } from "@/api/users";
import { ElMessage } from "element-plus";
import router from "@/router";



export const useAuthStore = defineStore("auth", () => {
    const token = ref<SaToken | null>();
    const user = ref<User>();
    const loginState = ref<boolean>(token.value != null && user.value != null); // 登录状态

    const isOnlined = computed(() => {
        return loginState.value && user.value != null && user.value.id != null && token.value != null;
    });

    const authorPrivilege = computed(() => {
        return user.value?.id === 1;
    });

    // 从 Cookie 中读取 token
    try {
        token.value = JSON.parse(Cookies.get('SF_BLOG_token') || 'null');
    } catch (error) {
        token.value = null;
    }

    const login = async (username: string, email: string, password: string, captchaKey: string, captchaCode: string): Promise<ResponseResult<string | SaToken>> => {
        const res = await usersService.login(
            password,
            captchaKey,
            captchaCode,
            username,
            email
        )
        if (res.code === 200 && res.data != null) {
            token.value = res.data as SaToken;
            const res2 = (await usersService.getUserDetail())
            Cookies.set('SF_BLOG_token', JSON.stringify(token.value), { expires: 7 });
            // console.log(token.value);
            if (res2.code === 200) {
                user.value = res2.data;
                loginState.value = true;
            } else {
                logout();
                return res;
            }
            return res;
        }
        return res;
    };

    const logout = () => {
        token.value = undefined;
        user.value = undefined;
        loginState.value = false;
        Cookies.remove('SF_BLOG_token');
        if (router.currentRoute.value.meta.requiresAuth === true) {
            router.push({ name: 'Home' });
        }
        usersService.logout();
    };

    const refreshUser = async () => {
        if (token.value != null) {
            try {
                const res = (await usersService.getUserDetail())
                if (res.code === 200) {
                    user.value = res.data;
                } else {
                    logout();
                    ElMessage.info('登录信息过期，请重新登录');
                    router.push({ name: 'Home' });
                }
            } catch (error) {
                logout();
            }
        }
    }




    return {
        token,
        user,
        loginState,
        isOnlined,
        authorPrivilege,
        logout,
        login,
        refreshUser
    };

}, { persist: { storage: localStorage } });