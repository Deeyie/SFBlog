import request, { CancelToken } from '@/utils/request';
import { ResponseResult, Page, PageRequest, FileInfo } from '@/types';
import { queryParams } from '@/utils';
import { CancelToken as Token } from 'axios';

export { CancelToken }

export interface FilePageRequest extends PageRequest {
    nickname?: string;
    filename?: string;
    type?: string;
}

export enum UploadType {
    image = 'image',
    avatar = 'avatar',
    video = 'video'
}

interface STS {
    dir: string; //限制上传的文件前缀。
    host: string; //Bucket域名。
    policy: string; //用户表单上传的策略（Policy），详情请参见Post Policy。
    security_token: string; //上传文件的安全令牌
    signature: string; //对Policy签名后的字符串。详情请参见Post Signature。
    x_oss_credential: string; //指明派生密钥的参数集
    x_oss_date: string; //请求的时间，其格式遵循ISO 8601日期和时间标准，例如20231203T121212Z。
    x_oss_signature_version: string; //指定签名的版本和算法，固定值为OSS4 - HMAC - SHA256。
    callback: string;//回调内容
}

export default {
    /**
     * 批量上传文件到 OSS（一次性获取签名）
     * @param files 文件数组
     * @param type 上传类型
     */
    async uploadMultipleFilesToOSS(files: File[], type: 'image' | 'avatar' | 'video') {
        if (!files || files.length === 0) {
            alert('请选择文件再上传');
            return;
        }

        try {
            // 1. 获取签名（只需一次）
            const signResponse = await request.get(`/get_post_signature_for_oss_upload?type=${type}`);
            const data: STS = signResponse.data;

            // 2. 分别上传每个文件
            const uploadPromises = files.map(async (file) => {
                const formData = new FormData();
                formData.append("success_action_status", "200");
                formData.append("policy", data.policy);
                formData.append("x-oss-signature", data.signature);
                formData.append("x-oss-signature-version", "OSS4-HMAC-SHA256");
                formData.append("x-oss-credential", data.x_oss_credential);
                formData.append("x-oss-date", data.x_oss_date);
                formData.append("key", data.dir + file.name); // 每个文件不同名
                formData.append("x-oss-security-token", data.security_token);
                formData.append("callback", data.callback);
                formData.append("file", file);

                const ossResponse = await request.post(data.host, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                    onUploadProgress: (progressEvent) => {
                        const progress = progressEvent.total
                            ? progressEvent.loaded / progressEvent.total
                            : 0;
                        console.log(`[文件 ${file.name}] 上传进度: ${(progress * 100).toFixed(2)}%`);
                    }
                });

                if (ossResponse.status !== 200) {
                    console.error(`文件 ${file.name} 上传失败`, ossResponse);
                    alert(`${file.name} 上传失败`);
                }

                return ossResponse;
            });

            const results = await Promise.all(uploadPromises);
            alert('所有文件上传完成');
            return results;
        } catch (error) {
            console.error('上传过程中发生错误:', error);
            alert('上传过程中出现异常，请重试');
        }
    },

    /**
     * 前端上传文件（使用 axios）
     * @param file 文件对象
     * @param type 文件类型
     */
    async uploadFileFromWeb(file: File, type: 'image' | 'avatar' | 'video') {
        if (!file) {
            alert('请选择一个文件再上传。');
            return;
        }

        try {
            // 1. 获取签名信息
            const signResponse = await request.get(`/get_post_signature_for_oss_upload?type=${type}`);
            const data: STS = signResponse.data;

            // 2. 构建 FormData
            const formData = new FormData();
            formData.append("success_action_status", "200");
            formData.append("policy", data.policy);
            formData.append("x-oss-signature", data.signature);
            formData.append("x-oss-signature-version", "OSS4-HMAC-SHA256");
            formData.append("x-oss-credential", data.x_oss_credential);
            formData.append("x-oss-date", data.x_oss_date);
            formData.append("key", data.dir + file.name); // 文件路径
            formData.append("x-oss-security-token", data.security_token);
            formData.append("callback", data.callback); // 回调地址
            formData.append("file", file); // 必须放在最后

            // 3. 上传到 OSS
            const ossResponse = await request.post(data.host, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                onUploadProgress: (progressEvent) => {
                    const progress = progressEvent.total
                        ? progressEvent.loaded / progressEvent.total
                        : 0;
                    console.log(`上传进度：${(progress * 100).toFixed(2)}%`);
                }
            });

            if (ossResponse.status === 200) {
                console.log("上传成功");
                alert("文件已上传");

                // 4. 解析回调数据（如果有的话）
                const callbackData = ossResponse.data;
                console.log("回调数据:", callbackData);
            } else {
                console.error("上传失败", ossResponse);
                alert("上传失败，请稍后再试");
            }
        } catch (error) {
            console.error("发生错误:", error);
            alert("上传过程中出现异常，请重试");
        }
    },

    // /**
    //  * 前端上传文件
    //  * @param file 文件对象
    //  * @param type 文件类型 
    //  */
    // async uploadFileFromWeb(file: File, type: 'image' | 'avatar' | 'video') {

    //     if (!file) {
    //         alert('请选择一个文件再上传。');
    //         return;
    //     }

    //     fetch(`/get_post_signature_for_oss_upload?type=${type}`, { method: "GET" })
    //         .then((response) => {
    //             if (!response.ok) {
    //                 throw new Error("获取签名失败");
    //             }
    //             return response.json();
    //         })
    //         .then((data: STS) => {
    //             let formData = new FormData();
    //             formData.append("success_action_status", "200");
    //             formData.append("policy", data.policy);
    //             formData.append("x-oss-signature", data.signature);
    //             formData.append("x-oss-signature-version", "OSS4-HMAC-SHA256");
    //             formData.append("x-oss-credential", data.x_oss_credential);
    //             formData.append("x-oss-date", data.x_oss_date);
    //             formData.append("key", data.dir + file.name); // 文件名
    //             formData.append("x-oss-security-token", data.security_token);
    //             formData.append("callback", data.callback);  // 添加回调参数
    //             formData.append("file", file); // file 必须为最后一个表单域

    //             return fetch(data.host, {
    //                 method: "POST",
    //                 body: formData
    //             });
    //         })
    //         .then((response) => {
    //             if (response.ok) {
    //                 console.log("上传成功");
    //                 alert("文件已上传");
    //                 return response.json();  // 解析回调信息
    //             } else {
    //                 console.log("上传失败", response);
    //                 alert("上传失败，请稍后再试");
    //             }
    //         })
    //         .then((callbackData) => {
    //             if (callbackData) {
    //                 //  回调处理
    //                 console.log("回调数据:", callbackData);
    //             }
    //         })
    //         .catch((error) => {
    //             console.error("发生错误:", error);
    //         });
    // },

    /**
    * 上传文件
    * @param type 上传文件的类型，如 "image", "avatar", "video"
    * @param file 要上传的文件
    * @param onProgress 上传进度回调函数，接收一个 0 到 1 之间的小数表示进度
    * @param cancelToken 用于取消请求的 CancelToken
    * @param local 是否上传到本地服务器，默认 true
    * @returns 返回长度为一的文件访问路径的数组
    */
    async uploadFile(type: "image" | "avatar" | "video", file: File, onProgress?: (progress: number) => void, signal?: AbortSignal,
        local: boolean = true): Promise<ResponseResult<string[]>> {
        const formData = new FormData();
        formData.append('files', file);

        formData.append('local', local.toString());


        const res = await request.post(`/file/upload/${type}`, formData, {
            meta: { requiresLogin: true },
            headers: {
                'Content-Type': 'multipart/form-data'
            },
            // 监听上传进度
            onUploadProgress: (progressEvent) => {
                if (onProgress && progressEvent.total) {
                    const progress = progressEvent.loaded / progressEvent.total;
                    onProgress(progress);
                }
            },
            signal
        });
        return res.data as ResponseResult<string[]>;
    },

    /**
     * 上传多个文件
     * @param type 上传文件的类型，如 "image", "avatar", "video"
     * @param files 要上传的文件数组
     * @param onProgress 上传进度回调函数，接收一个 0 到 1 之间的小数表示进度
     * @param cancelToken 用于取消请求的 CancelToken
     * @param local 是否上传到本地服务器，默认 true
     * @returns 上传结果
     */
    async uploadFiles(type: string, files: File[], onProgress?: (progress: number) => void, cancelToken?: Token, local: boolean = true): Promise<ResponseResult<string[]>> {

        const formData = new FormData();
        // 将多个文件添加到 FormData 中
        files.forEach((file) => {
            formData.append('files', file);
        });

        const res = await request.post(`/file/upload/${type}?local=${local}`, formData, {
            meta: { requiresLogin: true },
            // 监听上传进度
            onUploadProgress: (progressEvent) => {
                if (onProgress) {
                    let progress = 0;
                    if (progressEvent.total) {
                        progress = (progressEvent.loaded / progressEvent.total) * 100;
                    }
                    onProgress(progress);
                }
            },
            cancelToken
        });

        return res.data as ResponseResult<string[]>;
    },

    /**
     * 获取文件列表
     * @returns data：文件列表
     */
    async getFileList(params: PageRequest): Promise<ResponseResult<Page<FileInfo>>> {
        const queryParam = queryParams(params);
        const res = await request.get(`/file?${queryParam}`, { meta: { requiresLogin: true } });
        return res.data as ResponseResult<Page<FileInfo>>;
    },

    /**
     * 删除文件记录
     * @param ids 文件ID列表
     * @returns 
     */
    async delete(ids: number[]): Promise<ResponseResult<number>> {
        const res = await request.delete(`/file/${ids}`, { meta: { requiresLogin: true } });
        return res.data as ResponseResult<number>;
    }
}
