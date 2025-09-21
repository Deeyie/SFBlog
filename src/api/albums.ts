import request from '../utils/request';
import { PageRequest, Album, Photo, ResponseResult, Page } from '@/types';
import { objectToFormData, queryParams } from '../utils/index';

export interface AlbumPageRequest extends PageRequest {
    userId?: number;
    categoryId?: number;
    name?: string;
}

export interface AlbumRequest {
    userId: number;
    categoryId: number;
    name: string;
    cover?: string;
    description?: string;
    tagIdList?: number[];
}

export interface UpdateAlbum {
    id: number;
    categoryId?: number;
    name?: string;
    cover?: string;
    description?: string;
}

export default {
    /**
     * 添加相册
     * @param params 相册信息
     * @returns data：添加的相册
      */
    async add(params: AlbumRequest): Promise<ResponseResult<Album>> {
        const formData = objectToFormData(params);
        const res = (await request.post("/albums", formData, { meta: { requiresLogin: true } })).data as ResponseResult<Album>;
        return res;
    },

    /**
     * 删除相册
     * @param ids ID数组 
     * @returns data：删除的个数
     */
    async delete(ids: number[]): Promise<ResponseResult<number>> {
        return (await request.delete(`/albums/${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
    },


    /**
     * 更新相册信息
     * @param id 相册ID
     * @param name 相册名称
     * @returns data：是否更新成功
     */
    async update(params: UpdateAlbum): Promise<ResponseResult<Album>> {
        const formData = objectToFormData(params);
        return (await request.put("/albums", formData, { meta: { requiresLogin: true } })).data as ResponseResult<Album>;
    },
    /**
     * 获取相册列表
     * @param params 查询信息
     * @returns data：相册列表
     */
    async getList(params: AlbumPageRequest | null = null): Promise<ResponseResult<Page<Album>>> {
        if (params === null) {
            return (await request.get('/albums/public')).data as ResponseResult<Page<Album>>;
        }
        // 构建查询参数
        const queryParam = queryParams(params);
        const res = (await request.get(`/albums/public?${queryParam}`)).data as ResponseResult<Page<Album>>;
        return res;
    },

    /**
     * 获取相册详情
     * @param id 相册ID
     * @returns data：相册详情
     */
    async getDetail(id: number): Promise<ResponseResult<Album>> {
        return (await request.get(`/albums/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<Album>;
    },

    /**
     * 获取相册总数
     * @returns data：已发布的相册数
     */
    async getTotalNum(): Promise<ResponseResult<number>> {
        return (await request.get(`/albums/total_num`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
    },

    /**
     * 切换相册锁定状态
     * @param id 相册ID
     * @returns data：切换后的状态
     */
    async toggleLocked(id: number): Promise<ResponseResult<boolean>> {
        return (await request.put(`/albums/locked/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
    },

    /**
     * 添加相册浏览量
     * @param id 相册ID
     * @returns data：添加后的浏览量
     */
    async addViews(id: number): Promise<ResponseResult<number>> {
        return (await request.put(`/albums/add_views/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
    },

    /**
     * 添加相册分享量
     * @param id 相册ID
     * @returns data：添加后的分享量
     */
    async addShares(id: number): Promise<ResponseResult<number>> {
        return (await request.put(`/albums/add_shares/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
    },

    /**
     * 为相册添加照片
     * @param params 照片列表 
     * @returns 
     */
    async addPhotos(params: {
        albumId: number;
        url: string;
        description?: string;
    }[]): Promise<ResponseResult<string>> {
        return (await request.post("/albums/photos", params, { meta: { requiresLogin: true } })).data as ResponseResult<string>;
    },

    /**
     * 删除照片
     * @param ids 照片ID列表
     * @returns 
     */
    async deletePhotos(ids: number[]): Promise<ResponseResult<number>> {
        return (await request.delete(`/albums/photos/${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
    },



    /**
     * 更新照片信息
     * @param params 更新信息
     * @returns 
     */
    async updatePhoto(params: {
        id: number;
        name: string;
        description: string;
    }): Promise<ResponseResult<boolean>> {
        const formData = objectToFormData(params);
        return (await request.put("/albums/photos/update", formData, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
    },

    /**
     * 获取照片列表
     * @param albumId 相册ID
     * @returns 
     */
    async getPhotos(albumId: number): Promise<ResponseResult<Photo[]>> {
        return (await request.get(`/albums/photos/${albumId}`, { meta: { requiresLogin: true } })).data as ResponseResult<Photo[]>;
    },

}