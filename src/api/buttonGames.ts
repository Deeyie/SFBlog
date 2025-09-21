import request from '@/utils/request';
import { ResponseResult } from '@/types';
import { objectToFormData, } from '@/utils';

export interface ButtonOption {
    /**
     * 选项ID
     */
    id: number;

    /**
     * 好处描述
     */
    benefit: string;

    /**
     * 代价描述
     */
    cost: string;

    /**
     * 展示顺序
     */
    displayOrder?: number;

    /**
     * 创建时间
     */
    createdTime: Date;

    /**
     * 更新时间
     */
    updatedTime: Date;

    /**
     * 状态（1-启用 0-禁用）
     */
    status: number;

    /**
     * 标签
     */
    tags: string;
}

export interface ButtonOptionVO {
    /**
     * 选项ID
     */
    id: number;

    /**
     * 好处描述
     */
    benefit: string;

    /**
     * 代价描述
     */
    cost: string;

    /**
     * 标签
     */
    tags: string;

    /**
     * 展示次数
     */
    viewCount: number;

    /**
     * 接受次数
     */
    acceptCount: number;

    /**
     * 拒绝次数
     */
    rejectCount: number;

    /**
     * 接受比例
     */
    acceptRate: number;

    /**
     * 用户之前是否选择过（1-接受 0-拒绝 null-未选择）
     */
    userChoice: number;

    /**
     * 点赞数量
     */
    likeCount?: number;
}

export interface ButtonOptionCreation {
    /**
     * 好处描述
     */
    benefit: string;

    /**
     * 代价描述
     */
    cost: string;

    /**
     * 自定展示顺序
     */
    displayOrder?: number;

    /**
     * 标签（英文逗号分隔）
     */
    tags: string;
}

export interface UserChoiceDTO {
    /**
     * 用户ID
     */
    userId: number;

    /**
     * 选项ID
     */
    optionId: number;

    /**
     * 选择结果（1-接收 0-拒绝）
     */
    choiceResult: number;

    /**
     * IP地址
     */
    ipAddress?: string;
}

export default {
    /*             后台管理接口                */
    /**
     * 新增题目
     * @param params
     * @returns 
     */
    async add(params: ButtonOptionCreation): Promise<ResponseResult<ButtonOption>> {
        const formData = objectToFormData(params);
        return (await request.post('/admin/button-option', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            },
            meta: {
                requiresLogin: true,
            }
        })).data;
    },

    /**
     * 删除题目
     * @param ids
     * @returns 删除成功的题目数量
     */
    async delete(ids: number[]): Promise<ResponseResult<number>> {
        return (await request.delete(`/admin/button-option/${ids}`, {
            meta: {
                requiresLogin: true,
            }
        })).data;
    },

    /**
     * 批量新增题目
     * @param params
     * @returns 新增成功的题目数量
     */
    async batchAdd(params: ButtonOptionCreation[]): Promise<ResponseResult<number>> {
        return (await request.post('/admin/button-option/batch', { options: params }, {
            headers: {
                'Content-Type': 'application/json'
            }
            , meta: {
                requiresLogin: true,
            }
        })).data;
    },

    /**
     * 接收用户提交的题目
     * @param params 题目参数
     * @returns 
     */
    async accessOptionCreatedByUser(params: ButtonOptionCreation): Promise<ResponseResult<ButtonOption>> {
        const formData = objectToFormData(params);
        const res = await request.post('/admin/button-option/user', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
            , meta: {
                requiresLogin: true,
            }
        });
        return res.data;

    },

    /**
     * 拒绝用户提交的题目
     * @param params 题目参数
     * @returns 
     */
    async rejectOptionCreatedByUser(params: ButtonOptionCreation): Promise<ResponseResult<void>> {
        const formData = objectToFormData(params);
        const res = await request.post('/admin/button-option/user', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
            , meta: {
                requiresLogin: true,
            }
        });
        return res.data
    },

    /**
     * 获取用户创建的按钮选项
     * @param params
     * @returns
     */
    async getOptonsCreatedByUser(): Promise<ResponseResult<ButtonOptionCreation[]>> {
        const res = await request.get('/admin/button-option/user', {
            meta: {
                requiresLogin: true,
            }
        });
        return res.data

    },


    /*             以下用户页面接口                */
    /**
     * 用户添加按钮选项
     * @param params 创建选项参数
     * @returns 创建结果
     */
    async addOptionByUser(params: ButtonOptionCreation): Promise<ResponseResult<void>> {
        const res = await request.post('/button-game', params, {
            headers: {
                'Content-Type': 'application/json'
            },
            meta: {
                requiresLogin: true,
            }
        });
        return res.data

    },

    /**
     * 获取随机按钮选项
     * @param userId 用户ID，可选
     * @returns 随机按钮选项
     */
    async getRandomOption(userId?: number): Promise<ResponseResult<ButtonOptionVO>> {
        const query = userId ? `?userId=${userId}` : '';
        return (await request.get(`/button-game/random${query}`)).data;
    },

    /**
     * 按标签获取随机选项
     * @param tag 标签
     * @param userId 用户ID，可选
     * @returns 随机按钮选项
     */
    async getRandomOptionByTag(tag: string, userId?: number): Promise<ResponseResult<ButtonOptionVO>> {
        const query = userId ? `?userId=${userId}` : '';
        const res = await request.get(`/button-game/random/tag/${tag}${query}`);
        return res.data

    },

    /**
     * 获取所有标签
     * @returns 所有标签列表
     */
    async getAllTags(): Promise<ResponseResult<string[]>> {
        return (await request.get('/button-game/tags')).data;
    },

    /**
     * 用户做出选择
     * @param params 用户选择参数
     * @returns 操作结果
     */
    async makeChoice(params: UserChoiceDTO): Promise<ResponseResult<void>> {
        const res = await request.post('/button-game/choice', params, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return res.data

    },

    /**
     * 获取用户对特定选项的选择
     * @param userId 用户ID
     * @param optionId 选项ID
     * @returns 用户选择结果
     */
    async getUserChoice(userId: number, optionId: number): Promise<ResponseResult<number>> {
        const query = `?userId=${userId}&optionId=${optionId}`;
        const res = await request.get(`/button-game/choice${query}`);
        return res.data

    }

}

