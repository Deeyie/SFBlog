import { objectToFormData, queryParams } from '@/utils';
import request from '../utils/request';
import { ResponseResult, Page, PageRequest, Announcement } from '@/types';

export interface AnnouncementsPageRequest extends PageRequest {
  userId?: number;
  title?: string;
  content?: string;
}

export interface AnnouncementRequest {
  userId: number;
  title: string;
  content: string;
}

export type UpdateAnnouncement = {
  id: number;
  title: string;
  content: string;
}

export default {

  /**
   * 发布公告
   * @param params 公告信息 
   * @returns data：是否成功
   */
  async add(params: AnnouncementRequest): Promise<ResponseResult<boolean>> {
    const formData = objectToFormData(params);
    return (await request.post("/announcements", formData, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
  },

  /**
   * 删除公告
   * @param ids 公告ID列表
   * @returns data：删除的记录数
   */
  async delete(ids: number[]): Promise<ResponseResult<number>> {
    return (await request.delete(`/announcements/${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },

  /**
   * 更新公告
   * @param params 公告信息 
   * @returns data：是否成功
   */
  async update(params: UpdateAnnouncement): Promise<ResponseResult<boolean>> {
    const formData = objectToFormData(params);

    return (await request.put(`/announcements`, formData, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
  },

  /**
   * 获取公告列表
   * @param params 查询参数
   * @returns 
   */
  async getList(params: AnnouncementsPageRequest): Promise<ResponseResult<Page<Announcement>>> {
    if (params === null) {
      return (await request.get('/announcements/public')).data as ResponseResult<Page<Announcement>>;
    }
    // 构建查询参数
    const queryParam = queryParams(params);
    return (await request.get(`/announcements/public?${queryParam}`)).data as ResponseResult<Page<Announcement>>;
  },

  /**
   * 获取公告详情
   * @param id 公告ID
   * @returns data：公告详细
   */
  async getDetail(id: number): Promise<ResponseResult<Announcement>> {
    return (await request.get(`/announcements/${id}`)).data as ResponseResult<Announcement>;
  },

  /**
   * 获取公告总数
   * @returns data：公告总数
   */
  async getTotalNum(): Promise<ResponseResult<number>> {
    return (await request.get('/announcements/total_num')).data as ResponseResult<number>;
  },


  /**
   * 切换公告置顶状态
   * @param id 公告ID
   * @returns data：切换后的状态
   */
  async togglePinned(id: number): Promise<ResponseResult<boolean>> {
    return (await request.put(`/announcements/pinned/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
  },

  /**
   * 切换公告弹窗状态
   * @param id 公告ID
   * @returns data：切换后的状态
   */
  async togglePopUp(id: number): Promise<ResponseResult<boolean>> {
    return (await request.put(`/announcements/popup/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
  },

  /**
   * 切换公告首次进入弹窗状态
   * @param id 公告ID
   * @returns data：切换后的状态
   */
  async toggleFirstNotice(id: number): Promise<ResponseResult<boolean>> {
    return (await request.put(`/announcements/first_visit_notice/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
  },


  /**
   * 获取首次进入弹窗公告
   * @returns data：公告详细
   */
  async getFirstVisitNotice(): Promise<ResponseResult<Announcement>> {
    return (await request.get('/announcements/first_visit_notice/public')).data as ResponseResult<Announcement>;
  },

  /**
   * 获取弹窗公告
   * @returns data：公告列表
   * */
  async getPopupNotice(): Promise<ResponseResult<Announcement[]>> {
    return (await request.get('/announcements/pop_up/public')).data as ResponseResult<Announcement[]>;
  },

}
