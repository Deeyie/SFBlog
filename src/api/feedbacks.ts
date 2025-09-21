import request from '../utils/request';
import { PageRequest, Feedback, ResponseResult, FeedbackAttachment, Page } from '@/types';
import { objectToFormData, queryParams, removeEmptyFields } from '../utils/index';

export interface FeedbackQuery extends PageRequest {
  feedbackType?: string;
  status?: number[];
  title?: string;
  content?: string;
  priority?: number;
}

export interface FeedbackUpdate {
  id: number;
  feedbackType?: string;
  feedbackChannel?: string;
  title?: string;
  content?: string;
  contactInfo?: string;
  priority?: number;
  response?: string;
  status?: number;
}

export interface FeedbackCreation {
  userId?: number;
  feedbackType: number;
  feedbackChannel: number;
  title: string;
  content: string;
  contactInfo?: string;
}

export default {
  /**
   * 添加反馈
   * @param params 反馈信息
   * @returns data：添加的反馈
    */
  async add(params: FeedbackCreation): Promise<ResponseResult<Feedback>> {
    const formData = removeEmptyFields(objectToFormData(params));
    const res = (await request.post("/feedbacks", formData, { meta: { requiresLogin: false } })).data as ResponseResult<Feedback>;
    return res;
  },

  /**
   * 删除反馈
   * @param ids 反馈ID列表
   * @returns 删除结果
   */
  async delete(ids: number[]): Promise<ResponseResult<any>> {
    const res = (await request.delete(`/feedbacks/${ids.join(',')}`)).data as ResponseResult<any>;
    return res;
  },

  /**
   * 更新反馈
   * @param params 反馈更新信息
   * @returns 更新后的反馈
   */
  async update(params: FeedbackUpdate): Promise<ResponseResult<Feedback>> {
    const formData = objectToFormData(params);
    const res = (await request.put("/feedbacks", formData)).data as ResponseResult<Feedback>;
    return res;
  },

  /**
   * 获取反馈详情
   * @param feedbackId 反馈ID
   * @returns 反馈详情
   */
  async getDetail(feedbackId: number): Promise<ResponseResult<Feedback>> {
    const res = (await request.get(`/feedbacks/${feedbackId}`)).data as ResponseResult<Feedback>;
    return res;
  },

  /**
   * 分页查询反馈
   * @param queryDTO 查询参数
   * @returns 分页结果
   */
  async page(queryDTO: FeedbackQuery): Promise<ResponseResult<Page<Feedback>>> {
    const queryStr = queryParams(queryDTO);
    const res = (await request.get(`/feedbacks/public?${queryStr}`)).data as ResponseResult<Page<Feedback>>;
    return res;
  },

  /**
   * 获取反馈总数
   * @returns 反馈总数
   */
  async getTotalNum(): Promise<ResponseResult<number>> {
    const res = (await request.get("/feedbacks/total")).data as ResponseResult<number>;
    return res;
  },

  /**
   * 添加反馈附件
   * @param files 文件列表
   * @param feedbackId 反馈ID
   * @returns 添加结果
   */
  async addAttachments(files: File[], feedbackId: number): Promise<ResponseResult<string>> {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    })
    const res = (await request.post(`/feedbacks/attachments/${feedbackId}`, formData)).data as ResponseResult<string>;
    return res;
  },

  /**
   * 删除反馈附件
   * @param ids 附件ID列表
   * @returns 删除结果
   */
  async deleteAttachments(ids: number[]): Promise<ResponseResult<number>> {
    const res = (await request.delete(`/feedbacks/attachments/${ids.join(',')}`)).data as ResponseResult<number>;
    return res;
  },

  /**
   * 分页查询反馈附件
   * @param page 页码，默认值 1
   * @param pageSize 每页数量，默认值 6
   * @param begin 开始日期
   * @param end 结束日期
   * @returns 分页结果
   */
  async attachmentPage(params: PageRequest): Promise<ResponseResult<Page<FeedbackAttachment>>> {
    const queryStr = queryParams(params);
    const res = (await request.get(`/feedbacks/attachments?${queryStr}`)).data as ResponseResult<Page<FeedbackAttachment>>;
    return res;
  },

  /**
   * 根据反馈ID获取附件列表
   * @param FeedbackId 反馈ID
   * @returns 附件列表
   */
  async getAttachmentListByFeedbackId(FeedbackId: number): Promise<ResponseResult<FeedbackAttachment[]>> {
    const res = (await request.get(`/feedbacks/attachments/${FeedbackId}`)).data as ResponseResult<FeedbackAttachment[]>;
    return res;
  }
}