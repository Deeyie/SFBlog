import request from '../utils/request';
import { PageRequest, VisitorRecord, ResponseResult, Page } from '@/types';
import { objectToFormData, removeEmptyFields, queryParams } from '../utils/index';

export interface VisitorRecordPageRequest extends PageRequest {
  themeId?: number;
  username?: number;
  ipAddress?: string;
  city?: string;
  province?: string;
}

export interface VisitorRecordRequest {
  themeId: number;
  userId: number;
  ipAddress: string;
  userAgent: string;
  city: string;
  province: string;
  latitude: string;
  longitude: string;
}

export default {
  /**
   * 添加访客记录
   * @param params 访客记录信息（只需提供themeId和userId）
   * @returns data：添加的访客记录
   */
  async add(params: { themeId: number, userId: number }): Promise<ResponseResult<boolean>> {
    try {
      // 获取访客信息（IP、地理位置等）
      const visitorInfo = await getVisitorInfo();

      // 构建完整的访客记录请求参数
      const visitorRecordRequest: VisitorRecordRequest = {
        ...params,
        ...visitorInfo
      };

      const formData = objectToFormData(removeEmptyFields(visitorRecordRequest));
      const res = (await request.post("/visitorRecords/public", formData)).data as ResponseResult<boolean>;
      return res;
    } catch (error) {
      // console.error('添加访客记录失败:', error);
      throw error;

    }
  },

  /**
   * 删除访客记录
   * @param ids ID数组 
   * @returns data：删除的个数
   */
  async delete(ids: number[]): Promise<ResponseResult<number>> {
    return (await request.delete(`/visitorRecords/${ids}`, { meta: { requiresLogin: true } })).data as ResponseResult<number>;
  },

  /**
   * 更新访客记录
   * @param params 访客记录信息
   * @returns data：是否更新成功
   */
  async update(params: VisitorRecordRequest): Promise<ResponseResult<boolean>> {
    const formData = objectToFormData(removeEmptyFields(params));
    const res = (await request.put('/visitorRecords/public', formData)).data as ResponseResult<boolean>;
    return res;
  },

  /**
   * 获取访客记录列表
   * @param params 查询信息
   * @returns data：访客记录列表
   */
  async getList(params: VisitorRecordPageRequest | null = null): Promise<ResponseResult<Page<VisitorRecord>>> {
    if (params === null) {
      return (await request.get('/visitorRecords/public')).data as ResponseResult<Page<VisitorRecord>>;
    }
    // 构建查询参数
    const queryParam = queryParams(params);
    const res = (await request.get(`/visitorRecords/public?${queryParam}`)).data as ResponseResult<Page<VisitorRecord>>;
    return res;
  },

  /**
   * 获取访客记录总数
   * @returns data：已有的访客记录数
   */
  async getTotalNum(): Promise<ResponseResult<number>> {
    return (await request.get(`/visitorRecords/total_num`)).data as ResponseResult<number>;
  },
}

/**
 * 获取访客信息（IP地址、地理位置、浏览器信息等）
 * @returns Promise<{ipAddress, userAgent, city, province, latitude, longitude}>
 */
export const getVisitorInfo = async (): Promise<{
  ipAddress: string;
  userAgent: string;
  city: string;
  province: string;
  latitude: string;
  longitude: string;
}> => {
  // 获取用户代理信息
  const userAgent = navigator.userAgent;

  // 尝试使用 Geolocation API 获取位置信息
  try {
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      } else {
        reject(new Error('浏览器不支持地理位置 API'));
      }
    });

    const latitude = position.coords.latitude.toString();
    const longitude = position.coords.longitude.toString();

    // 导入城市数据
    const citysModule = await import('../assets/map/citys');
    const citys = citysModule.default;

    // 尝试根据经纬度匹配本地城市数据
    let city = '';
    let province = '';
    for (const [localCity, [localLng, localLat]] of Object.entries(citys)) {
      if (localLat.toString() === latitude && localLng.toString() === longitude) {
        city = localCity;
        // 假设城市数据结构中包含省份信息，这里需要根据实际情况调整
        // 例如 citys 结构为 { city: [longitude, latitude, province] }
        // province = localProvince; 
        break;
      }
    }
    console.log('获取位置信息成功：', position);


    // 尝试使用第三方 API 获取 IP 地址
    const apiList = [
      { url: 'https://ipapi.co/json/', cityField: 'city', provinceField: 'region', latField: 'latitude', lngField: 'longitude' }
    ];

    let ipAddress = '';
    for (const api of apiList) {
      try {
        const response = await fetch(api.url);
        const data = await response.json();
        ipAddress = data.ip || data.query || '';
        break;
      } catch (error) {
        // 如果不是最后一个 API，继续尝试下一个
        if (api !== apiList[apiList.length - 1]) {
          continue;
        }
      }
    }

    return {
      ipAddress,
      userAgent,
      city,
      province,
      latitude,
      longitude
    };
  } catch (geolocationError) {
    console.error('使用 Geolocation API 获取位置信息失败:', geolocationError);

    // 尝试使用的第三方 API 列表
    const apiList = [
      { url: 'https://ipapi.co/json/', cityField: 'city', provinceField: 'region', latField: 'latitude', lngField: 'longitude' }
    ];

    // 导入城市数据
    const citysModule = await import('../assets/map/citys');
    const citys = citysModule.default;

    for (const api of apiList) {
      try {
        // 使用 API 获取 IP 和地理位置信息
        const response = await fetch(api.url);
        const data = await response.json();

        // 获取 API 返回的城市和省份
        let city = data[api.cityField] || '';
        const province = data[api.provinceField] || '';

        // 尝试匹配本地城市数据
        const cityKeys = Object.keys(citys);

        // 首先尝试直接匹配
        if (!cityKeys.includes(city)) {
          // 如果直接匹配失败，尝试模糊匹配
          for (const localCity of cityKeys) {
            if (localCity.includes(city) || city.includes(localCity)) {
              city = localCity;
              break;
            }
          }
        }

        // 如果有匹配的城市，使用本地坐标
        let latitude = data[api.latField]?.toString() || '';
        let longitude = data[api.lngField]?.toString() || '';
        if (citys[city]) {
          [longitude, latitude] = citys[city];
        }

        return {
          ipAddress: data.ip || data.query || '',
          userAgent,
          city,
          province,
          latitude: latitude.toString(),
          longitude: longitude.toString()
        };
      } catch (apiError) {
        // 如果不是最后一个 API，继续尝试下一个
        if (api !== apiList[apiList.length - 1]) {
          continue;
        }
      }
    }

    // 所有 API 都失败，返回默认值
    return {
      ipAddress: '',
      userAgent,
      city: '',
      province: '',
      latitude: '',
      longitude: ''
    };
  }
};