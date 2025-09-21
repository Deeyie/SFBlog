import request from '@/utils/request'; // 假设这是封装好的请求工具
import { User, ResponseResult } from '@/types'; // 假设 User 类型定义在该路径
import { Page } from '@/types'; // 假设 Page 类型定义在该路径

export default {
    /**
     * 用户关注操作
     * @param userId 用户ID
     * @param friendId 被关注用户ID
     * @param verifyMessage 验证消息，默认值为 "我们已经是好友了，赶快来和我聊天吧！"
     * @returns 操作结果
     */
    async followUser(userId: number, friendId: number, verifyMessage: string = '我们已经是好友了，赶快来和我聊天吧！'): Promise<ResponseResult> {
        const params = { userId, friendId, verifyMessage };
        const res = await request.post('/social/follow', {}, { params });
        return res.data as ResponseResult;
    },

    /**
     * 用户取消关注操作
     * @param userId 用户ID
     * @param friendId 被取消关注用户ID
     * @returns 操作结果
     */
    async unfollowUser(userId: number, friendId: number): Promise<ResponseResult> {
        const params = { userId, friendId };
        const res = await request.delete('/social/unfollow', { params });
        return res.data as ResponseResult;
    },

    /**
     * 调整用户好友关系
     * @param userId 用户ID
     * @param friendId 好友ID
     * @param relationStatus 关系状态
     * @param relationType 关系类型
     * @returns 操作结果
     */
    async adjustSocialRelations(
        userId: number,
        friendId: number,
        relationStatus: number,
        relationType: number
    ): Promise<ResponseResult> {
        const params = { userId, friendId, relationStatus, relationType };
        const res = await request.put('/social/adjust', {}, { params });
        return res.data as ResponseResult;
    },

    /**
     * 获取用户好友关系列表
     * @param userId 用户ID
     * @param type 关系类型，默认值为 "friends"
     * @returns 用户列表
     */
    async getList(userId: number, type: string = 'friends'): Promise<ResponseResult<User[]>> {
        const params = { userId, type };
        const res = await request.get('/social', { params });
        return res.data as ResponseResult<User[]>;
    },

    /**
     * 分页查询用户
     * @param page 页码，默认值为 1
     * @param pageSize 每页数量，默认值为 10
     * @param username 用户名
     * @param nickname 用户昵称
     * @param begin 开始日期
     * @param end 结束日期
     * @returns 分页结果
     */
    async page(
        page: number = 1,
        pageSize: number = 10,
        username?: string,
        nickname?: string,
        begin?: string,
        end?: string
    ): Promise<ResponseResult<Page<User>>> {
        const params: Record<string, any> = { page, pageSize };
        if (username) params.username = username;
        if (nickname) params.nickname = nickname;
        if (begin) params.begin = begin;
        if (end) params.end = end;
        const res = await request.get('/social/page', { params });
        return res.data as ResponseResult<Page<User>>;
    },
};