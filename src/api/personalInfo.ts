import { queryParams } from '@/utils';
import request from '../utils/request';
import { ResponseResult, ResumeInfo, PageRequest, PersonalInfo, ContactInfo, OtherInfo } from '@/types';

export interface PersonalInfosPageRequest extends PageRequest {
  userId?: number;
  title?: string;
  content?: string;
}

export interface PersonalInfoRequest {
  personalResume: string;
  experience: string;
  detail: string;
}

export interface ContactInfoRequest {
  id?: number;
  icon: string;
  name: string;
  contact: string;
}

export interface OtherInfoRequest {
  id?: number;
  image: string;
  title: string;
  detail: string;
}

export enum InfoType {
  PEXP = 'personal_experience',
  WEXP = 'work_experience',
  WS = 'web_story'
}

export default {

  /**
   * 添加个人信息
   * @param params 个人信息 
   * @returns data：是否成功
   */
  async add(params: PersonalInfoRequest): Promise<ResponseResult<boolean>> {
    return (await request.post("/my_info/personal_info", params)).data as ResponseResult<boolean>;
  },

  /**
   * 删除个人信息
   * @param id 个人信息ID
   * @returns data：删除成功
   */
  async delete(id: number): Promise<ResponseResult<boolean>> {
    return (await request.delete(`/my_info/personal_info/${id}`)).data as ResponseResult<boolean>;
  },

  /**
   * 更新个人信息
   * @param params 个人信息信息 
   * @returns data：是否成功
   */
  async update(params: {
    id: number;
    personalResume: string;
    experience: string;
    detail: string;
  }): Promise<ResponseResult<boolean>> {
    return (await request.put(`/my_info/personal_info`, params)).data as ResponseResult<boolean>;
  },

  /**
   * 获取个人信息详情
   * @param id 个人信息ID
   * @returns data：个人信息详细
   */
  async getDetail(id: number): Promise<ResponseResult<PersonalInfo>> {
    return (await request.get(`/my_info/personal_info/${id}`)).data as ResponseResult<PersonalInfo>;
  },

  /**
   * 添加联系方式
   * @param params 联系方式信息
   * @returns data：是否成功
   */
  async addContactInfo(params: ContactInfo): Promise<ResponseResult<boolean>> {
    const queryParam = queryParams(params);
    return (await request.post("/my_info/contact", queryParam)).data as ResponseResult<boolean>;
  },

  /**
   * 删除联系方式
   * @param id 联系方式ID
   * @returns data：是否成功
   */
  async deleteContactInfo(id: number): Promise<ResponseResult<boolean>> {
    return (await request.delete(`/my_info/contact/${id}`)).data as ResponseResult<boolean>;
  },

  /**
   * 更新联系方式
   * @param params 联系方式信息
   * @returns data：是否成功
   */
  async updateContactInfo(params: ContactInfo): Promise<ResponseResult<boolean>> {
    const queryParam = queryParams(params);
    return (await request.put("/my_info/contact", queryParam)).data as ResponseResult<boolean>;
  },

  /**
   * 获取联系方式列表
   * @returns data：联系方式列表
   */
  async getContactInfoList(): Promise<ResponseResult<ContactInfo[]>> {
    return (await request.get("/my_info/contact")).data as ResponseResult<ContactInfo[]>;
  },

  /**
   * 添加其它信息
   * @param params 其它信息
   * @returns data：是否成功
   */
  async addOtherInfo(params: OtherInfo, info: InfoType): Promise<ResponseResult<boolean>> {
    const queryParam = queryParams(params);
    return (await request.post(`/my_info/${info}`, queryParam)).data as ResponseResult<boolean>;
  },

  /**
   * 删除其它信息
   * @param id 其它信息ID
   * @returns data：是否成功
   */
  async deleteOtherInfo(id: number, info: InfoType): Promise<ResponseResult<boolean>> {
    return (await request.delete(`/my_info/${info}/${id}`)).data as ResponseResult<boolean>;
  },

  /**
   * 更新其它信息
   * @param params 其它信息
   * @returns data：是否成功
   */
  async updateOtherInfo(params: OtherInfo, info: InfoType): Promise<ResponseResult<boolean>> {
    const queryParam = queryParams(params);
    return (await request.put(`/my_info/${info}`, queryParam)).data as ResponseResult<boolean>;
  },

  /**
   * 获取其它信息列表
   * @returns data：其它信息列表
   */
  async getOtherInfoList(info: InfoType): Promise<ResponseResult<OtherInfo[]>> {
    return (await request.get(`/my_info/${info}`)).data as ResponseResult<OtherInfo[]>;
  },

  /**
   * 获取个人简历信息
   * @param id 个人信息ID
   * @returns data：个人简历信息
   */
  async getPersonalResume(id: number): Promise<ResponseResult<ResumeInfo>> {
    return (await request.get(`/my_info/user/public/${id}`)).data as ResponseResult<ResumeInfo>;
  },

}
