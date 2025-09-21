import request from '../utils/request';
import { PageRequest, Tag, ResponseResult, Page } from '@/types';
import { objectToFormData, queryParams } from '../utils/index';


export interface TagQuery extends PageRequest {
  name?: string;
}

export interface TagCreation {
  name: string;
  slug: string;
}


export default {
  /**
   * 添加标签
   * @param tag 标签列表
   * @returns 
   */
  async addTags(tag: TagCreation[]): Promise<ResponseResult<number[]>> {
    return (await request.post('/tags', tag, { meta: { requiresLogin: true } })).data as ResponseResult<number[]>;
  },

  /**
   * 删除标签
   * @param ids ID数组 
   * @returns data：删除的个数
   */
  async delete(ids: number[]): Promise<ResponseResult<number>> {
    return (await request.delete(`/tags/${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },

  /**
   * 获取标签列表
   * @param params 查询信息
   * @returns data：标签列表
   */
  async getList(params: PageRequest | null = null): Promise<ResponseResult<Page<Tag>>> {
    if (params === null) {
      return (await request.get('/tags/public')).data as ResponseResult<Page<Tag>>;
    }
    // 构建查询参数
    const queryParam = queryParams(params);
    const res = (await request.get(`/tags/public?${queryParam}`)).data as ResponseResult<Page<Tag>>;
    return res;
  },

  /**
   * 获取标签总数
   * @returns data：已发布的标签数
   */
  async getTotalNum(): Promise<ResponseResult<number>> {
    return (await request.get(`/barrages/total_num`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },
}