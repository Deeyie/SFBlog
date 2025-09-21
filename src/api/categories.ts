import request from '../utils/request';
import { PageRequest, Category, ResponseResult } from '@/types';
import { objectToFormData } from '../utils/index';

export interface CategoryPageRequest extends PageRequest {
  userId: number;
  themeId: number;
}

export default {
  /**
   * 添加分类
   * @param params 分类信息
   * @returns data：成功添加的分类ID
   */
  async add(params: {
    userId: number;
    themeId: number;
    name: string;
  }): Promise<ResponseResult<number>> {
    const formData = objectToFormData(params);
    const res = (await request.post("/categories", formData, { meta: { requiresLogin: true } })).data as ResponseResult;
    return res;
  },

  /**
   * 删除分类
   * @param ids ID数组 
   * @returns data：删除的个数
   */
  async delete(ids: number[]): Promise<ResponseResult<number>> {
    return (await request.delete(`/categories/${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },


  /**
   * 更新分类信息
   * @param id 分类ID
   * @param name 分类名称
   * @returns data：是否更新成功
   */
  async update(id: number, name: string): Promise<ResponseResult<boolean>> {
    const formData = objectToFormData({ id, name });
    return (await request.put("/categories", formData, { meta: { requiresLogin: true } })).data as ResponseResult;
  },
  /**
   * 获取分类列表
   * @param params 查询信息
   * @returns data：分类列表
   */
  async getList(params: CategoryPageRequest): Promise<ResponseResult<Category[]>> {
    if (params === null) {
      throw new Error("无请求参数");
    }
    // 构建查询参数
    const queryParams = new URLSearchParams(
      Object.entries(params).reduce((acc, [key, value]) => {
        if (value !== undefined) {
          acc[key] = String(value); // 将所有值转换为字符串
        }
        return acc;
      }, {} as Record<string, string>)
    );
    const res = (await request.get(`/categories/public?${queryParams.toString()}`)).data as ResponseResult<Category[]>;
    return res;
  },



}