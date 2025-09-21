import request from '../utils/request';
import { PageRequest, Barrage, ResponseResult, Page } from '@/types';
import { objectToFormData, queryParams } from '../utils/index';

export interface BarragePageRequest extends PageRequest {
  userId?: number;
  content?: string;
}

export default {
  /**
   * 发布弹幕
   * @param params 弹幕信息
   * @returns data：添加的弹幕
    */
  async add(params: {
    userId: number;
    content: string;
  }): Promise<ResponseResult<Barrage>> {
    const formData = objectToFormData(params);
    const res = (await request.post("/barrages", formData, { meta: { requiresLogin: true } })).data as ResponseResult<Barrage>;
    return res;
  },

  /**
   * 删除弹幕
   * @param ids ID数组 
   * @returns data：删除的个数
   */
  async delete(ids: number[]): Promise<ResponseResult<number>> {
    return (await request.delete(`/barrages/${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },

  /**
   * 获取弹幕列表
   * @param params 查询信息
   * @returns data：弹幕列表
   */
  async getList(params: BarragePageRequest | null = null): Promise<ResponseResult<Page<Barrage>>> {
    if (params === null) {
      return (await request.get('/barrages/public')).data as ResponseResult<Page<Barrage>>;
    }
    // 构建查询参数
    const queryParam = queryParams(params);
    const res = (await request.get(`/barrages/public?${queryParam}`)).data as ResponseResult<Page<Barrage>>;
    return res;
  },

  /**
   * 获取弹幕总数
   * @returns data：已发布的弹幕数
   */
  async getTotalNum(): Promise<ResponseResult<number>> {
    return (await request.get(`/barrages/total_num`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },
}