/**
 * 格式化时间
 * @param time 时间字符串
 * @param format 格式化格式，默认为：yyyy-MM-dd HH:mm:ss
 * @returns 格式化后的时间字符串，例如：2025-04-01 14:24:05
 */
export type FormatTimeType = 'yyyy-MM-dd HH:mm:ss:SSS' | 'yyyy-MM-dd HH:mm:ss' | 'yyyy-MM-dd HH:mm' | 'yyyy-MM-dd' | 'yyyy-MM' | 'yyyy';
export function formattedTime(time: string | undefined, format: FormatTimeType = 'yyyy-MM-dd HH:mm'): string {
    if (!time) {
        return '-------';
    }

    const date = new Date(time);
    if (isNaN(date.getTime())) {
        console.error('Invalid time string:', time);
        return '-------';
    }

    const diff = Date.now() - date.getTime();

    // 一分钟内
    if (diff < 60 * 1000) {
        return '刚刚'
    }

    // 一小时内
    if (diff < 60 * 60 * 1000) {
        return `${Math.floor(diff / (60 * 1000))}分钟前`
    }

    // 一天内
    if (diff < 24 * 60 * 60 * 1000) {
        return `${Math.floor(diff / (60 * 60 * 1000))}小时前`
    }

    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();
    const milliseconds = date.getMilliseconds();

    const formatMap: { [key: string]: number } = {
        'yyyy': year,
        'MM': month,
        'dd': day,
        'HH': hours,
        'mm': minutes,
        'ss': seconds,
        'SSS': milliseconds
    };

    return format.replace(/yyyy|MM|dd|HH|mm|ss|SSS/g, match => {
        const value = formatMap[match];
        switch (match) {
            case 'MM':
            case 'dd':
            case 'HH':
            case 'mm':
            case 'ss':
                return value < 10 ? `0${value}` : `${value}`;
            case 'SSS':
                return value < 10 ? `00${value}` : value < 100 ? `0${value}` : `${value}`;
            default:
                return `${value}`;
        }
    });
}

/**
 * 格式化文件大小
 * @param size    文件大小
 * @returns 
 */
export const formatSize = (size: number) => {
    if (!size) return ''

    const units = ['B', 'KB', 'MB', 'GB']
    let formattedSize = size
    let unitIndex = 0

    while (formattedSize >= 1024 && unitIndex < units.length - 1) {
        formattedSize /= 1024
        unitIndex++
    }

    return `${formattedSize.toFixed(2)} ${units[unitIndex]}`
}

/**
 * 格式化数字，将大数字转换为更易读的形式（例如1000转为1k）
 * @param num 要格式化的数字
 * @returns 格式化后的字符串
 */
export function formatNumber(num: number | undefined): string {
    if (num === undefined || num === null) return '0'
    if (num < 1000) return num.toString()
    if (num < 10000) return (num / 1000).toFixed(1) + 'K'
    return (num / 10000).toFixed(1) + '万'
}

/**
 * 构建查询参数字符串
 * @param params 查询参数
 * @returns 查询参数字符串
 */
export function queryParams(params: Record<string, any>): string {
    return new URLSearchParams(
        Object.entries(params).reduce((acc, [key, value]) => {
            if (value !== undefined) {
                acc[key] = String(value); // 将所有值转换为字符串
            }
            return acc;
        }, {} as Record<string, string>)
    ).toString();
}


/**
 * 将对象转换为 FormData
 * @param obj 需要转换的对象
 * @returns 转换后的 FormData
 */
export function objectToFormData(obj: Record<string, any>): FormData {
    const formData = new FormData();
    for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
            formData.append(key, obj[key]);
        }
    }
    return formData;
}



import JSEncrypt from 'jsencrypt'
/**
 * RSA 加密
 * @param plaintext 需要加密的明文
 * @returns 加密后的密文
 */
export function rsaEncrypt(plaintext: string): string {
    // 获取 RSA 公钥
    const publicKey = import.meta.env.VITE_RSA_PUBLIC_KEY;

    // 创建 JSEncrypt 实例
    const encryptor = new JSEncrypt();
    encryptor.setPublicKey(publicKey);

    // 使用 RSA 公钥对密码进行加密
    const encryptedPassword = encryptor.encrypt(plaintext);

    if (!encryptedPassword) {
        throw new Error('加密失败');
    }
    return encryptedPassword;
}


import { JwtPayload } from 'jsonwebtoken';
import { jwtDecode } from 'jwt-decode' // 引入 jwt-decode 库
import { ref } from 'vue';

/**
 * 获取 JWT 中的 payload
 * @param token JWT
 * @returns 
 */
export function decodeJwt(token: string): JwtPayload | undefined {
    try {
        if (!token) return;
        const decodedToken = jwtDecode(token);
        return decodedToken;
    } catch (err) {
        console.error('解析失败', err);
    }
}

/**
 * 通过组件模板获取组件实例类型
 * @param _comp 组件
 * @returns 
 */
export function useCompRef<T extends abstract new (...args: any) => any>(_comp: T) {
    return ref<InstanceType<T>>()
}

/**
 * 将对象中的空字段（null、undefined、空字符串）移除
 * @param data 对象
 * @returns 移除空字段后的对象
 */
export const removeEmptyFields = (data: any): any => {
    if (data instanceof FormData) {
        const newFormData = new FormData();
        // 遍历 FormData 的所有键值对
        for (const [key, value] of data.entries()) {
            // 仅当值为字符串时检查是否为空
            if (typeof value !== 'string' || value !== '') {
                newFormData.append(key, value);
            }
        }
        return newFormData;
    }
    // 处理普通对象
    if (typeof data === 'object' && data !== null) {
        if (Array.isArray(data)) {
            return data.map(removeEmptyFields);
        }
        const result: Record<string, any> = {};
        for (const [key, value] of Object.entries(data)) {
            if (value !== null && value !== undefined && value !== '') {
                result[key] = removeEmptyFields(value);
            }
        }
        return result;
    }
    return data;
};

/**
 * 创建一个防抖函数，该函数在指定的等待时间后执行传入的函数。
 * 如果在等待时间内再次调用该函数，会重新计时。
 * @param func - 要防抖的函数。
 * @param wait - 等待的时间（毫秒）。
 * @param immediate - 是否在开始时立即执行函数，默认为 false。
 * @returns 防抖后的函数。
 */
export function debounce<F extends (...args: any[]) => any>(
    func: F,
    wait: number,
    immediate: boolean = false
): (...args: Parameters<F>) => ReturnType<F> {
    let timeout: NodeJS.Timeout | null = null;
    let args: Parameters<F> | null = null;
    let context: ThisParameterType<F> | null = null;
    let timestamp: number = 0;
    let result: ReturnType<F>;

    const later = function (): void {
        // 距上一次触发时间间隔
        const last = Date.now() - timestamp;

        // 上次被包装函数被调用时间间隔 last 小于设定时间间隔 wait
        if (last < wait && last > 0) {
            timeout = setTimeout(later, wait - last);
        } else {
            timeout = null;
            // 如果设定为 immediate === true，因为开始边界已经调用过了此处无需调用
            if (!immediate) {
                if (context && args) {
                    result = func.apply(context, args);
                }
                if (!timeout) {
                    context = null;
                    args = null;
                }
            }
        }
    };

    return function (this: ThisParameterType<F>, ...newArgs: Parameters<F>): ReturnType<F> {
        context = this;
        args = newArgs;
        timestamp = Date.now();
        const callNow = immediate && !timeout;
        // 如果延时不存在，重新设定延时
        if (!timeout) {
            timeout = setTimeout(later, wait);
        }
        if (callNow) {
            if (context && args) {
                result = func.apply(context, args);
            }
            context = null;
            args = null;
        }

        return result;
    };
}

/**
 * 判断输入的字符串是否为有效的URL
 * @param input 待判断的字符串
 * @returns 如果是有效的URL返回true，否则返回false
 */
export function isUrl(input: string): boolean {
    const urlRegex = /^(https?|ftp):\/\/[^s/$.?#].[^s]*$/i;
    return urlRegex.test(input);
}


/**
 * 打开一个新的链接。
 * @param href - 要打开的链接地址。
 * @param target - 链接打开的目标位置，默认为 '_blank'。
 */
export function openLink(href: string, target: '_blank' | '_self' | '_parent' | '_top' | string = '_blank') {
    const a = document.createElement('a');
    a.href = href;
    a.target = target;
    a.rel = 'noopener noreferrer';
    a.click();
}


/**
 * 是否为空，针对数组、对象、字符串、new Map()、new Set()、null、undefined 进行判断，null、undefined 直接返回 true
 * @param val 需要判断的值
 * @returns 返回值类型为 boolean
 */
export function isAllEmpty(val: unknown): boolean {
    if (val === null || val === undefined) {
        return true;
    }
    if (typeof val === 'string') {
        return val.trim() === '';
    }
    if (Array.isArray(val)) {
        return val.length === 0;
    }
    if (val instanceof Map || val instanceof Set) {
        return val.size === 0;
    }
    if (typeof val === 'object') {
        return Object.keys(val).length === 0;
    }
    return false;
}

/**
 * 判断传入的值是否为字符串
 * @param val 需要判断的值
 * @returns 如果是字符串则返回 true，否则返回 false
 */
export function isString(val: unknown): boolean {
    return typeof val === 'string';
}


/**
 * 深拷贝函数，递归复制对象或数组。
 * @param target - 要拷贝的目标对象或数组。
 * @returns 拷贝后的新对象或数组。
 */
export function cloneDeep(target: any): any {
    if (typeof target !== 'object' || target === null) {
        return target;
    }

    let result: any;
    if (Array.isArray(target)) {
        result = [];
        for (let i = 0; i < target.length; i++) {
            result[i] = cloneDeep(target[i]);
        }
    } else {
        result = {};
        for (const key in target) {
            if (target.hasOwnProperty(key)) {
                result[key] = cloneDeep(target[key]);
            }
        }
    }

    return result;
}

/**
 * 求数组的交集，返回一个新数组，包含所有数组中都存在的元素。
 * @param arrays   需要求交集的数组
 * @returns 
 */
export function intersection(...arrays: any[][]): any[] {
    if (arrays.length === 0) return [];
    const firstArray = arrays[0];
    return firstArray.filter(item => {
        if (typeof item === 'object' && item !== null) return false;
        return arrays.every(arr => arr.includes(item));
    });
}

/**
 * 判断母体数组是否包含子体数组中的全部元素
 * @param c 子体数组，元素类型可以是 string、number 或其他类型
 * @param m 母体数组，元素类型为 unknown
 * @returns 如果母体数组包含子体数组的全部元素返回 true，否则返回 false
 */
export function isIncludeAllChildren(c: Array<string | number | unknown>, m: Array<unknown>): boolean {
    return c.every(child => m.some(member => {
        if (typeof child === 'object' && child !== null && typeof member === 'object' && member !== null) {
            return JSON.stringify(child) === JSON.stringify(member);
        }
        return child === member;
    }));
}



/**
 * 将毫秒数转换为时间字符串
 * @param ms 毫秒数
 * @returns 时间字符串，格式可能为 MM:SS 或 HH:MM:SS
 */
export function formatMillisecondsToTime(ms: number): string {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((ms % (1000 * 60)) / 1000);

    // 补零函数
    const padZero = (num: number) => num.toString().padStart(2, '0');

    if (hours > 0) {
        return `${padZero(hours)}:${padZero(minutes)}:${padZero(seconds)}`;
    }
    return `${padZero(minutes)}:${padZero(seconds)}`;
}