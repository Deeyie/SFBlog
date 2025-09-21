import request from '../utils/request';
import { PageRequest, Comment, Reply, ResponseResult, Page } from '@/types';
import { objectToFormData, queryParams } from '../utils/index';

export interface CommentPageRequest extends PageRequest {
    userId?: number;
    themeId?: number;
    contentId?: number;
    content?: string;
    hot?: boolean;
}

export interface ReplyPageRequest extends PageRequest {
    content?: string;
    commentId?: number;
}

export interface CommentRequest {
    theme: Theme;
    userId: number;
    contentId: number;
    content: string;
}

export interface ReplyRequest {
    commentId: number;
    userId: number;
    parentReplyId: number;
    content: string;
}

export enum Theme {
    article = 'articles',
    album = 'albums',
    videos = 'videos',
    notes = 'notes',
    button_options = 'button_options'
}


export default {
    /**
     * 发布评论
     * @param params 评论信息
     * @returns data：新记录的ID
      */
    async add(params: CommentRequest): Promise<ResponseResult<number>> {
        const formData = objectToFormData(params);
        const res = (await request.post("/comments", formData, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
        return res;
    },

    /**
     * 删除评论
     * @param ids ID数组 
     * @returns data：删除的个数
     */
    async delete(ids: number[]): Promise<ResponseResult<number>> {
        return (await request.delete(`/comments/${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
    },

    /**
     * 获取评论列表
     * @param params 查询信息
     * @returns data：评论列表
     */
    async getList(params: CommentPageRequest | null = null): Promise<ResponseResult<Page<Comment>>> {
        if (params === null) {
            return (await request.get('/comments/public')).data as ResponseResult<Page<Comment>>;
        }
        // 构建查询参数
        const queryParam = queryParams(params);
        const res = (await request.get(`/comments/public?${queryParam}`)).data as ResponseResult<Page<Comment>>;
        return res;
    },

    /**
     * 获取评论详情
     * @param id 评论ID
     * @returns data：评论详情
     */
    async getDetail(id: number): Promise<ResponseResult<Comment>> {
        return (await request.get(`/comments/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<Comment>;
    },

    /**
    * 添加回复
    * @param params 回复信息
    * @returns data：新纪录ID
     */
    async addReply(params: ReplyRequest): Promise<ResponseResult<number>> {
        const formData = objectToFormData(params);
        const res = (await request.post("/comments/replies", formData, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
        return res;
    },

    /**
     * 删除回复
     * @param ids ID数组 
     * @returns data：删除的个数
     */
    async deleteReplies(ids: number[]): Promise<ResponseResult<number>> {
        return (await request.delete(`/comments/replies${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
    },

    /**
     * 切换某个内容下的评论置顶状态
     * @param id 评论ID
     * @param theme 主题
     * @param contentId 内容ID
     * @returns data：切换后的状态
     */
    async togglePinned(id: number, theme: Theme, contentId: number): Promise<ResponseResult<boolean>> {
        const formData = objectToFormData({ id, theme, contentId });
        return (await request.put(`/comments/pinned`, formData, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
    },

    /**
     * 获取评论的回复列表
     * @param params 查询信息
     * @returns data：评论回复列表
     */
    async getRepliesList(params: ReplyPageRequest): Promise<ResponseResult<Page<Reply>>> {
        const queryParam = queryParams(params);
        const res = (await request.get(`/comments/replies?${queryParam}`, { meta: { requiresLogin: true } })).data as ResponseResult<Page<Reply>>;
        return res;
    },


}