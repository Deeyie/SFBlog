import request from '../utils/request';
import { Page, PageRequest, User, ResponseResult } from '@/types';
import { objectToFormData, rsaEncrypt } from '../utils/index';

export interface UserPageRequest extends PageRequest {
  username?: string;
  nickname?: string;
  gender?: boolean;
}

export interface UserUpdateDTO {
  id?: number;
  nickname?: string;
  email?: string;
  avatar?: string;
  age?: number;
  gender?: number;
  biography?: string;
  phone?: string;
  birthday?: string;
}

export interface SaToken {
  tokenName: string,
  tokenValue: string,
  isLogin: boolean,
  loginId: string,
  loginType: string,
  tokenTimeout: number,
  sessionTimeout: number,
  tokenSessionTimeout: number,
  tokenActiveTimeout: number,
  loginDeviceType: string,
  tag: any
}

export default {
  /**
   * 用户注册
   * @param params 注册信息
   * @returns 
   */
  async register(params: {
    email: string;
    username: string;
    password: string;
    nickname: string;
    code: string;
  }): Promise<ResponseResult<User | boolean>> {
    const registerJson = JSON.stringify({ password: params.password });
    const registerCiphertext = rsaEncrypt(registerJson)
    const formData = objectToFormData({
      ciphertext: registerCiphertext,
      email: params.email,
      username: params.username,
      nickname: params.nickname,
      emailCode: params.code
    })
    const res = (await request.post("/users/register", formData)).data as ResponseResult<User | boolean>;
    return res;
  },

  /**
   * 用户登录
   * @param password  用户密码
   * @param captchaKey 图形验证码键
   * @param captchaCode 图形验证码
   * @param username 用户名
   * @param email 用户邮箱账号
   * @returns 
   */
  async login(password: string, captchaKey: string, captchaCode: string, username: string = '', email: string = ''): Promise<ResponseResult<SaToken>> {
    if (username === '' && email === '') {
      return Promise.reject('请输入用户名或邮箱');
    }
    let loginJson = '';
    if (username !== '') {
      loginJson = JSON.stringify({ username, password });
    } else if (email !== '') {
      loginJson = JSON.stringify({ email, password });
    }

    try {
      const loginCiphertext = rsaEncrypt(loginJson)
      const formData = objectToFormData({ loginCiphertext, captchaKey, captchaCode });
      const response = (await request.post('/authorize/login', formData)).data as ResponseResult;
      return response;

    } catch (error) {
      return Promise.reject(error);
    }
  },

  /**
   * 注销登录
   */
  async logout(): Promise<ResponseResult<boolean>> {
    return (await request.post('/authorize/logout', { meta: { requiresLogin: true } })).data as ResponseResult;
  },

  async kickUser(id: number): Promise<ResponseResult<boolean>> {
    return (await request.post(`/users/kick?userId=${id}`, { meta: { requiresLogin: true } })).data as ResponseResult;
  },


  /**
   * 检测注册信息
   * @param email 邮箱账号
   * @returns 
   */
  async checkRegistered(username: string = '', email: string = '', nickname: string = ''): Promise<ResponseResult<boolean>> {
    if (username === '' && email === '' && nickname === '') {
      return Promise.reject('至少输入一项检测的信息');
    }
    let type = '';
    let param = '';
    if (username !== '') {
      type = 'username';
      param = username;
    } else if (email !== '') {
      type = 'email';
      param = email;
    } else if (nickname !== '') {
      type = 'nickname';
      param = nickname;
    }
    const res = (await request.get(`/users/checked_user_registered?${type}=${param}`)).data as ResponseResult;
    return res;
  },

  /**
   * 更新用户信息
   * @param user 需要更新的用户信息
   * @returns 
   */
  async updateUser(user: UserUpdateDTO): Promise<ResponseResult<User>> {
    const formData = objectToFormData(user);
    return (await request.put("/users", formData, { meta: { requiresLogin: true } })).data as ResponseResult;
  },

  /**
   * 修改密码
   * @param password 用户密码
   * @param email 用户邮箱
   * @param code 邮箱验证码
   * @returns 是否成功
   */
  async changePassword(password: string, email: string, code: string): Promise<ResponseResult<boolean>> {
    const passwordJson = JSON.stringify({ password, email });
    const ciphertext = rsaEncrypt(passwordJson)
    const formData = objectToFormData({
      code,
      ciphertext,
    });
    return (await request.put(`/users/change_password`, formData)).data as ResponseResult;
  },

  /**
   * 切换用户状态
   * @param id 用户ID
   * @returns 
   */
  async toggleUserStatus(id: number): Promise<ResponseResult<boolean>> {
    return (await request.put(`/users/status?userId=${id}`, { meta: { requiresLogin: true } })).data as ResponseResult;
  },

  /**
   * 更改用户权限
   * @param id 用户ID
   * @param roleName 角色名称
   * @returns 
   */
  async changeUserRoles(id: number, roleName: 'super' | 'admin' | 'user'): Promise<ResponseResult<boolean>> {
    return (await request.put(`/users/change_permission?userId=${id}&roleName=${roleName}`, { meta: { requiresLogin: true } })).data as ResponseResult;
  },

  /**
   * 查询用户状态
   * @param id 用户ID
   * @returns 
   */
  async getUserStatus(id: number): Promise<ResponseResult<boolean>> {
    return (await request.get(`/users/status?id=${id}`, { meta: { requiresLogin: true } })).data as ResponseResult;
  },

  /**
   * 获取用户列表
   * @param params 查询信息
   * @returns 
   */
  async getUsersList(params: UserPageRequest): Promise<ResponseResult<Page<User>>> {
    if (params === null) {
      return request.get('/users')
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
    const res = (await request.get(`/users?${queryParams.toString()}`)).data as ResponseResult<Page<User>>;
    return res;
  },


  /**
   * 删除用户
   * @param ids 用户ID数组 
   * @returns data：删除的个数
   */
  async deleteUser(ids: number[]): Promise<ResponseResult<number>> {
    return (await request.delete(`/users/${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult;
  },

  /**
   * 获取用户总数
   * @returns data:已注册的用户数
   */
  async getUserTotalNum(): Promise<ResponseResult<number>> {
    return (await request.get(`/users/total_num`, { meta: { requiresLogin: true } })).data as ResponseResult;
  },

  /**
   * 获取用户详情
   * @returns 
   */
  async getUserDetail(): Promise<ResponseResult<User>> {
    return (await request.get(`/users/detail`, { meta: { requiresMySelf: true } })).data as ResponseResult;
  },

  /**
   * 更新用户头像
   * @param formData 包含头像文件的FormData对象
   * @returns 
   */
  async updateAvatar(formData: FormData): Promise<ResponseResult<string>> {
    return (await request.post('/users/avatar', formData, {
      meta: { requiresLogin: true },
      headers: { 'Content-Type': 'multipart/form-data' }
    })).data as ResponseResult<string>;
  }

}