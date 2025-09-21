import request from '../utils/request';
import { PageRequest, Note, ResponseResult, Page, NoteAttachment } from '@/types';
import { objectToFormData, queryParams } from '../utils/index';

export interface NoteQuery extends PageRequest {
  userIds?: number[];
  content?: string;
}

export interface NoteUpdate {
  id: number;
  content: string;
}

export interface NoteCreation {
  userId: number;
  content: string;
  tagIdList: number[];
}



export default {
  /**
   * 添加笔记
   * @param params 笔记信息
   * @returns data：添加的笔记
    */
  async add(params: NoteCreation): Promise<ResponseResult<Note>> {
    const formData = objectToFormData(params);
    const res = (await request.post("/notes", formData, { meta: { requiresLogin: true } })).data as ResponseResult<Note>;
    return res;
  },

  /**
   * 删除笔记
   * @param ids ID数组 
   * @returns data：删除的个数
   */
  async delete(ids: number[]): Promise<ResponseResult<number>> {
    return (await request.delete(`/notes/${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },


  /**
   * 更新笔记信息
   * @param params 更新的内容
   * @returns data：是否更新成功
   */
  async update(params: NoteUpdate): Promise<ResponseResult<Note>> {
    const formData = objectToFormData(params);
    return (await request.put("/notes", formData, { meta: { requiresLogin: true } })).data as ResponseResult<Note>;
  },
  /**
   * 获取笔记列表
   * @param params 查询信息
   * @returns data：笔记列表
   */
  async getList(params: NoteQuery = {}): Promise<ResponseResult<Page<Note>>> {
    if (params === null) {
      return (await request.get('/notes/public')).data as ResponseResult<Page<Note>>;
    }
    // 构建查询参数
    const queryParam = queryParams(params);
    const res = (await request.get(`/notes/public?${queryParam}`)).data as ResponseResult<Page<Note>>;
    return res;
  },

  /**
   * 获取笔记详情
   * @param id 笔记ID
   * @returns data：笔记详情
   */
  async getDetail(id: number): Promise<ResponseResult<Note>> {
    return (await request.get(`/notes/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<Note>;
  },

  /**
   * 获取笔记总数
   * @returns data：已发布的笔记数
   */
  async getTotalNum(): Promise<ResponseResult<number>> {
    return (await request.get(`/notes/total_num`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },

  /**
   * 切换笔记锁定状态
   * @param id 笔记ID
   * @returns data：切换后的状态
   */
  async toggleLocked(id: number): Promise<ResponseResult<boolean>> {
    return (await request.put(`/notes/locked/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
  },

  /**
   * 切换笔记置顶状态
   * @param id 笔记ID
   * @returns data：切换后的状态
   */
  async togglePinned(id: number): Promise<ResponseResult<boolean>> {
    return (await request.put(`/notes/pinned/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;
  },

  /**
   * 更改笔记状态
   * @param id 笔记ID
   * @returns data：切换后的状态
   */
  async toggleStatus(id: number, status: 'approved' | 'rejected'): Promise<ResponseResult<boolean>> {
    return (await request.put(`/notes/status?id=${id}&status=${status}`, { meta: { requiresLogin: true } })).data as ResponseResult<boolean>;

  },

  /**
   * 添加笔记浏览量
   * @param id 笔记ID
   * @returns data：添加后的浏览量
   */
  async addViews(id: number): Promise<ResponseResult<number>> {
    return (await request.put(`/notes/add_views/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },

  /**
   * 添加笔记分享量
   * @param id 笔记ID
   * @returns data：添加后的分享量
   */
  async addShares(id: number): Promise<ResponseResult<number>> {
    return (await request.put(`/notes/add_shares/${id}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },

  /**
   * 笔记附件
   * @param attachmentsList 附件列表 
   * @returns 
   */
  async addAttachments(attachmentsList: NoteAttachment[]): Promise<ResponseResult<string>> {
    // 验证 params 是否符合预期
    if (!Array.isArray(attachmentsList)) {
      throw new Error("params must be an array");
    }

    for (const item of attachmentsList) {
      if (typeof item.noteId !== 'number' || typeof item.url !== 'string') {
        throw new Error("Each item in params must have noteId (number), url (string)");
      }
    }
    return (await request.post("/notes/attachments", attachmentsList, { meta: { requiresLogin: true } })).data as ResponseResult<string>;
  },

  /**
   * 删除附件
   * @param ids 附件ID列表
   * @returns 
   */
  async deleteAttachments(ids: [number]): Promise<ResponseResult<number>> {
    return (await request.delete(`/notes/attachments/${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },

}