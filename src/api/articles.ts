import request from '../utils/request';
import { PageRequest, Article, ResponseResult, Page } from '@/types';
import { objectToFormData, queryParams, removeEmptyFields } from '../utils/index';

export interface ArticlePageRequest extends PageRequest {
    userId?: number;
    categoryId?: number;
    title?: string;
    description?: string;
    content?: string;
}

export interface UpdateArticle {
    id: number;
    categoryId?: number;
    title?: string;
    description?: string;
    content?: string;
    cover?: string;
}

export interface PublishArticle {
    userId: number;
    categoryId: number;
    title: string;
    description: string;
    content: string;
    cover: string;
    tagIdList?: number[];
}

export default {
    /**
     * 添加文章
     * @param params 文章信息
     * @returns data：添加的文章
      */
    async add(params: PublishArticle): Promise<ResponseResult<Article>> {
        const formData = objectToFormData(removeEmptyFields(params));
        const res = (await request.post("/articles", formData, { meta: { requiresLogin: true } })).data as ResponseResult<Article>;
        return res;
    },

    /**
     * 删除文章
     * @param ids ID数组 
     * @returns data：删除的个数
     */
    async delete(ids: number[]): Promise<ResponseResult<number>> {
        return (await request.delete(`/articles/${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
    },


    /**
     * 更新文章信息
     * @param params 文章信息
     * @returns data：是否更新成功
     */
    async update(params: UpdateArticle): Promise<ResponseResult<boolean>> {
        const formData = objectToFormData(removeEmptyFields(params));
        return (await request.put("/articles", formData, { meta: { requiresLogin: true } })).data as ResponseResult;
    },
    /**
     * 获取文章列表
     * @param params 查询信息
     * @returns data：文章列表
     */
    async getList(params: ArticlePageRequest | null = null): Promise<ResponseResult<Page<Article>>> {
        if (params === null) {
            return (await request.get('/articles/public')).data as ResponseResult<Page<Article>>;
        }
        // 构建查询参数
        const queryParam = queryParams(params);
        const res = (await request.get(`/articles/public?${queryParam}`)).data as ResponseResult<Page<Article>>;
        return res;
    },

    /**
     * 获取文章详情
     * @param id 文章ID
     * @returns data：文章详情
     */
    async getDetail(id: number): Promise<ResponseResult<Article>> {
        return (await request.get(`/articles/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<Article>;
    },

    /**
     * 获取文章总数
     * @returns data：已发布的文章数
     */
    async getTotalNum(): Promise<ResponseResult<number>> {
        return (await request.get(`/articles/total_num`)).data as ResponseResult<number>;
    },

    /**
     * 切换文章置顶状态
     * @param id 文章ID
     * @returns data：切换后的状态
     */
    async togglePinned(id: number): Promise<ResponseResult<boolean>> {
        return (await request.put(`/articles/pinned/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
    },

    /**
     * 切换文章锁定状态
     * @param id 文章ID
     * @returns data：切换后的状态
     */
    async toggleLocked(id: number): Promise<ResponseResult<boolean>> {
        return (await request.put(`/articles/locked/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
    },

    /**
     * 添加文章浏览量
     * @param id 文章ID
     * @returns data：添加后的浏览量
     */
    async addViews(id: number): Promise<ResponseResult<number>> {
        return (await request.put(`/articles/add_views/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
    },

    /**
     * 添加文章分享量
     * @param id 文章ID
     * @returns data：添加后的分享量
     */
    async addShares(id: number): Promise<ResponseResult<number>> {
        return (await request.put(`/articles/add_shares/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
    },



}