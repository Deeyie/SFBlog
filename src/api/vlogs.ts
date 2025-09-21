import request from '../utils/request';
import { PageRequest, Vlog, ResponseResult, Page } from '@/types';
import { objectToFormData, queryParams } from '../utils/index';

export interface VlogPageRequest extends PageRequest {
  userId?: number;
  content?: string;
}

export default {
  /**
   * 发布日志
   * @param params 日志信息
   * @returns data：是否成功
    */
  async add(params: {
    userId: number;
    content: string;
  }): Promise<ResponseResult<boolean>> {
    const formData = objectToFormData(params);
    const res = (await request.post("/personalRecords", formData, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
    return res;
  },

  /**
   * 删除日志
   * @param ids ID数组 
   * @returns data：删除的个数
   */
  async delete(ids: number[]): Promise<ResponseResult<number>> {
    return (await request.delete(`/personalRecords/${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },

  /**
   * 获取日志列表
   * @param params 查询信息
   * @returns data：日志列表
   */
  async getList(params: VlogPageRequest | null = null): Promise<ResponseResult<Page<Vlog>>> {
    if (params === null) {
      return (await request.get('/personalRecords/public')).data as ResponseResult<Page<Vlog>>;
    }
    // 构建查询参数
    const queryParam = queryParams(params);
    const res = (await request.get(`/personalRecords/public?${queryParam}`)).data as ResponseResult<Page<Vlog>>;
    return res;
  },

  /**
   * 获取日志详情
   * @param id 日志ID
   * @returns 
   */
  async getDetail(id: number): Promise<ResponseResult<Vlog>> {
    return (await request.get(`/personalRecords/${id}`)).data as ResponseResult<Vlog>;
  },

  /**
   * 获取日志总数
   * @returns data：已发布的日志数
   */
  async getTotalNum(): Promise<ResponseResult<number>> {
    return (await request.get(`/personalRecords/total_num`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },

  async update(params: { id: number, content: string }): Promise<ResponseResult<boolean>> {
    const formData = objectToFormData(params);
    return (await request.put(`/personalRecords`, formData, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
  }
}