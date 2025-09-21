import request from '../utils/request';
import { PageRequest, OperationLog, ResponseResult, Page } from '@/types';
import { objectToFormData, queryParams } from '../utils/index';

export interface OperationLogPageRequest extends PageRequest {
  userId?: number;
  eventType?: string;
  ipAddress?: string;
}

export interface OlogRequest {
  userId: number;
  eventType: string;
  module: string;
  eventDescription: string;
  ipAddress: string;
}

export default {
  /**
   * 发布日志
   * @param params 日志信息
   * @returns data：是否成功
    */
  async add(params: OlogRequest): Promise<ResponseResult<boolean>> {
    const formData = objectToFormData(params);
    const res = (await request.post("/operationLogs", formData, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
    return res;
  },

  /**
   * 删除日志
   * @param ids ID数组 
   * @returns data：删除的个数
   */
  async delete(ids: number[]): Promise<ResponseResult<number>> {
    return (await request.delete(`/operationLogs/${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },

  /**
   * 获取日志列表
   * @param params 查询信息
   * @returns data：日志列表
   */
  async getList(params: OperationLogPageRequest | null = null): Promise<ResponseResult<Page<OperationLog>>> {
    if (params === null) {
      return (await request.get('/operationLogs', { meta: { requiresLogin: true } })).data as ResponseResult<Page<OperationLog>>;
    }
    // 构建查询参数
    const queryParam = queryParams(params);
    const res = (await request.get(`/operationLogs?${queryParam}`, { meta: { requiresLogin: true } })).data as ResponseResult<Page<OperationLog>>;
    return res;
  },

  /**
   * 获取日志总数
   * @returns data：已发布的日志数
   */
  async getTotalNum(): Promise<ResponseResult<number>> {
    return (await request.get(`/operationLogs/total_num`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },
}