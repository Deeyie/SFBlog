import request from '../utils/request';
import { ResponseResult } from '@/types';
import { objectToFormData, queryParams } from '../utils/index';

export type Theme = 'articles' | 'albums' | 'videos' | 'notes' | 'barrages' | 'comments' | 'replies' | 'album_photos' | 'button_options';

export interface LikedObject {
    theme: Theme;
    userId: number;
    contentId: number;
}

export default {
    /**
     * 点击点赞按钮
     * @param params 内容定位信息
     * @returns data：当前是否点赞该内容
      */
    async clickLikes(params: LikedObject): Promise<ResponseResult<boolean>> {
        const formData = objectToFormData(params);
        const res = (await request.post("/likes", formData, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
        return res;
    },

    /**
     * 获取用户喜欢过的内容的ID列表
     * @param params 查询信息
     * @returns data：内容ID数组
     */
    async getList(params: { theme: Theme, userId: number }): Promise<ResponseResult<number[]>> {
        if (params === null) {
            return (await request.get('/likes')).data as ResponseResult<number[]>;
        }
        // 构建查询参数
        const queryParam = queryParams(params);
        const res = (await request.get(`/likes?${queryParam}`, { meta: { requiresLogin: true } })).data as ResponseResult<number[]>;
        return res;
    },

}