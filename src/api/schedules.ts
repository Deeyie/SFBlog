import request from '@/utils/request';
import { PageRequest, ResponseResult, Page } from '@/types';
import { objectToFormData, queryParams, rsaEncrypt } from '@/utils';

export interface AuthInfoQuery extends PageRequest {
    account?: string;
    email?: string;
    status?: boolean;
}

export interface InfoToGetSchedule {
    id: number;
    userId?: number;
    account: string;
    email: string;
    status: number; // 0：弃用 1：启用
    createdTime: string;
    updatedTime: string;
}

export default {
    /**
     * 提交授权信息
     * @param account 账号
     * @param password 密码
     * @param email 邮箱
     * @param verifyCode 验证码
     * @returns data：是否成功
     */
    async submitAuthInfo(account: string, password: string, email: string, verifyCode: string): Promise<ResponseResult<boolean>> {
        const encryptedPassword = rsaEncrypt(password)
        return (await request.post("/schedules/registration", {
            account,
            password: encryptedPassword,
            email,
            verifyCode
        })).data as ResponseResult;
    },

    /**
     * 删除授权信息
     * @param ids 授权信息ID列表
     * @returns data：删除数
     */
    async deleteAuthInfo(ids: number[]): Promise<ResponseResult<number>> {
        return (await request.delete("/schedules/" + ids.join(","))).data as ResponseResult;
    },

    /**
     * 切换授权信息状态
     * @param id 授权信息ID
     * @returns data：修改结果
     */
    async toggleStatus(id: number): Promise<ResponseResult<boolean>> {
        return (await request.put("/schedules/status/" + id)).data as ResponseResult;
    },

    /**
     * 设置库存
     * @param inventory 库存数
     * @param expires 有效时间（秒）
     * @returns data：修改结果
     */
    async setInventory(inventory: number, expires: number): Promise<ResponseResult<boolean>> {
        const params = { inventory, expires };
        const formData = objectToFormData(params);
        return (await request.post("/schedules/inventory", formData)).data as ResponseResult;
    },

    /**
     * 删除库存
     * @returns data：删除结果
     */
    async deleteInventory(): Promise<ResponseResult<string>> {
        return (await request.delete("/schedules/inventory")).data as ResponseResult;
    },

    /**
     * 获取库存信息
     * @returns data：{inventory: 库存数, expires: 剩余有效时间（秒）}
     */
    async getInventory(): Promise<ResponseResult<{
        inventory: number;
        expires: number;
    }>> {
        return (await request.get("/schedules/inventory")).data as ResponseResult;
    },


    /**
     * 获取已授权信息
     * @param query 查询参数
     * @returns data：已授权信息列表
     */
    async getAuthInfoList(query: AuthInfoQuery): Promise<ResponseResult<Page<InfoToGetSchedule>>> {
        const queryStr = queryParams(query);
        return (await request.get("/schedules?" + queryStr)).data as ResponseResult;
    }


}

