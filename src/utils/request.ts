import axios from 'axios'; // 引入 axios 库
import { ElMessage } from 'element-plus';
// import { serializeObject } from '../utils/serialize';
import { useAuthStore } from '../stores/auth';
import { useAppStore } from '@/stores/app';

// 扩展 Axios 请求配置类型
declare module "axios" {
    interface AxiosRequestConfig<D = any> {
        meta?: {
            requiresLogin?: boolean,
            requiresMySelf?: boolean,
            requiresStatus?: boolean,
        }; // 添加自定义 meta 属性
    }
}

export const CancelToken = axios.CancelToken;

// 根据环境变量设置 baseURL
// const baseURL = process.env.NODE_ENV === 'production' ? import.meta.env.VITE_API_BASE_URL : '/api';
const baseURL = '/api';

const instance = axios.create({
    baseURL: baseURL,
    timeout: 10000, // 请求超时时间
});


// 请求拦截器
instance.interceptors.request.use(
    config => {
        const auth = useAuthStore()
        const app = useAppStore()

        if (config.meta?.requiresLogin) {
            if (!auth.isOnlined) {
                ElMessage.info('请先登录！')
                app.showLoginForm = true
                return new Promise(() => { });
            }
        } else if (config.meta?.requiresMySelf) {
            if (!auth.token) {
                return new Promise(() => { });
            }
        }

        config.headers['X-Request-Source'] = import.meta.env.VITE_PLATFORM;

        // 获取 token
        const token = auth.token;
        // 如果 token 存在且不是登录请求，则添加 token 到请求头
        if (token && config.url !== '/login') {
            config.headers['Authorization'] = JSON.stringify(token);
        }

        // 将查询参数转换为 URL 编码
        if (config.params) {
            const params = new URLSearchParams(config.params);
            config.url = `${config.url}?${params.toString()}`;
            // 清空 params，避免 axios 再次处理
            config.params = {};
        }

        // // 确保请求体中的未赋值属性为 null
        // if (config.method === 'post' || config.method === 'put') {
        //     if (config.data && typeof config.data === 'object') {
        //         config.data = JSON.parse(serializeObject(config.data));
        //     }
        // }

        return config;
    },
    error => {

        return Promise.reject(new Error(error.message));
    }
);

// 响应拦截器
instance.interceptors.response.use(
    response => {
        if (response.status == 200) {
            return response;
        }
        ElMessage.error('请求失败！')
        return new Promise(() => { });

        //return Promise.reject(response);
    },
    error => {


        if (error.response.status === 401) {
            ElMessage.info('请先登录！')
        } else if (error.response.status === 403) {
            ElMessage.error('权限不足！')
        } else if (error.response.status === 404) {
            ElMessage.error('请求地址错误！')
        }

        throw error.response.data;

        // return new Promise(() => { });

        // return Promise.reject(error);
    }
);

export default instance;