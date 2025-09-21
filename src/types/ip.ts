export interface IpConfig {
    ip: string;        // 当前IP地址
    organization: string;        // IP所属组织
    asn: number;        // ASN
    network: string;        // 网络
    country_cn: string;        // 国家
    country: string;        // 国家英文
    country_code: string;        // 国家代码
    city_cn: string;        // 城市
    city: string;        // 城市英文
    continent_cn: string;        // 州
    continent: string;        // 州英文
    continent_code: string;        // 州代码
    postal: string;        // 邮政编码
    latitude: string;        // 纬度
    longitude: string;        // 经度
    timezone: string;        // 时区
    metro_code: string;        // 地铁编码
    region_code: number;        // 省份编码
    region_cn: string;        // 省份
    region: string;        // 省份英文
    ip_type: string       // IP类型; RES: 住宅; DC: 机房
}