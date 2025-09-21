import { objectToFormData } from '@/utils';
import request from '../utils/request';
import { ResponseResult } from '@/types';


export interface VerifyInfo {
  expireTime: string
}

export interface Captcha {
  dataUrl: string,
  expireTime: number,
  captchaKey: string
}

export default {
  /**
   * 发送邮箱验证码
   * @param email 用户邮箱账号
   * @returns 
   */
  async SendEmailCode(email: string): Promise<ResponseResult<VerifyInfo>> {
    return (await request.get(`/verify/send_verification_code?email=${email}`)).data as ResponseResult<VerifyInfo>;
  },

  /**
   * 验证邮箱验证码
   * @param email 用户邮箱账号
   * @param code 验证码
   * @returns 
   */
  async verifyEmailCode(email: string, code: string): Promise<ResponseResult<boolean>> {
    const params = { email, code };
    const formData = objectToFormData(params);
    return (await request.post("/verify/verify_code", formData)).data as ResponseResult<boolean>;
  },
  /**
   * 获取图形验证码
   * @returns 
   */
  async getCaptcha(): Promise<ResponseResult<Captcha>> {
    return (await request.get('/verify/generate_captcha')).data as ResponseResult<Captcha>;
  },
  /**
   * 验证图形验证码
   * @param captchaKey 验证码键
   * @param code 验证码
   * @returns 
   */
  async verifyCaptcha(captchaKey: string, code: string): Promise<ResponseResult<boolean>> {
    const params = { captchaKey, code };
    const formData = objectToFormData(params);
    return (await request.post('/verify/verify_captcha', formData)).data as ResponseResult<boolean>;
  }
}