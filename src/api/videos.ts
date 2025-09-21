import request from '../utils/request';
import { PageRequest, Video, ResponseResult, Page } from '@/types';
import { objectToFormData, queryParams } from '../utils/index';

export interface VideoPageRequest extends PageRequest {
    userId?: number;
    categoryId?: number;
    title?: string;
    description?: string;
}

export interface UpdateVideo {
    id: number;
    categoryId?: number;
    title?: string;
    description?: string;
    cover?: string;
    url?: string;
}

export interface VideoPost {
    userId: number;
    categoryId: number;
    title: string;
    cover: string;
    duration: number;
    description?: string;
    url: string;
    tagIdList?: number[];
}

export default {
    /**
     * 发布视频
     * @param params 视频信息
     * @returns data：添加的视频
      */
    async add(params: VideoPost): Promise<ResponseResult<Video>> {
        const formData = objectToFormData(params);
        const res = (await request.post("/videos", formData, { meta: { requiresLogin: true } })).data as ResponseResult<Video>;
        return res;
    },

    /**
     * 删除视频
     * @param ids ID数组 
     * @returns data：删除的个数
     */
    async delete(ids: number[]): Promise<ResponseResult<number>> {
        return (await request.delete(`/videos/${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
    },


    /**
     * 更新视频信息
     * @param params 视频信息
     * @returns data：是否更新成功
     */
    async update(params: UpdateVideo): Promise<ResponseResult<boolean>> {
        const formData = objectToFormData(params);
        return (await request.put("/videos", formData, { meta: { requiresLogin: true } })).data as ResponseResult;
    },
    /**
     * 获取视频列表
     * @param params 查询信息
     * @returns data：视频列表
     */
    async getList(params: VideoPageRequest | null = null): Promise<ResponseResult<Page<Video>>> {
        if (params === null) {
            return (await request.get('/videos/public')).data as ResponseResult<Page<Video>>;
        }
        // 构建查询参数
        const queryParam = queryParams(params);
        const res = (await request.get(`/videos/public?${queryParam}`)).data as ResponseResult<Page<Video>>;
        return res;
    },

    /**
     * 获取视频详情
     * @param id 视频ID
     * @returns data：视频详情
     */
    async getDetail(id: number, reading: boolean = true): Promise<ResponseResult<Video>> {
        return (await request.get(`/videos/${id}?reading=${reading}`, { meta: { requiresLogin: true } })).data as ResponseResult<Video>;
    },

    /**
     * 获取视频总数
     * @returns data：已发布的视频数
     */
    async getTotalNum(): Promise<ResponseResult<number>> {
        return (await request.get(`/videos/total_num`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
    },

    /**
     * 切换视频置顶状态
     * @param id 视频ID
     * @returns data：切换后的状态
     */
    async togglePinned(id: number): Promise<ResponseResult<boolean>> {
        return (await request.put(`/videos/pinned/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
    },

    /**
     * 切换视频锁定状态
     * @param id 视频ID
     * @returns data：切换后的状态
     */
    async toggleLocked(id: number): Promise<ResponseResult<boolean>> {
        return (await request.put(`/videos/locked/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
    },

    /**
     * 添加视频浏览量
     * @param id 视频ID
     * @returns data：添加后的浏览量
     */
    async addViews(id: number): Promise<ResponseResult<number>> {
        return (await request.put(`/videos/add_views/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
    },

    /**
     * 添加视频分享量
     * @param id 视频ID
     * @returns data：添加后的分享量
     */
    async addShares(id: number): Promise<ResponseResult<number>> {
        return (await request.put(`/videos/add_shares/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
    },



}