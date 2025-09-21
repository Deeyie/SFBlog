/**
 * 响应信息
 */
export interface ResponseResult<T = any> {
    code: number; // 响应状态码
    message: string; // 响应消息
    data?: T; // 响应数据
    timestamp: number; // 响应时间戳
}

/**
 * 分页信息响应
 */
export interface Page<T> {
    total: number; // 总记录数
    rows: T[]; // 数据列表
}

/**
 * 分页信息请求
 */
export interface PageRequest {
    begin?: string; // 时间范围
    end?: string; // 时间范围
    page?: number; // 分页查询的页码
    pageSize?: number; // 每页记录数
}

/**
 * 角色
 */
export type RoleType = 'super' | 'admin' | 'user'

/**
 * 用户信息
 */
export interface User {
    id: number; // 用户ID
    email: string; // 邮箱
    username: string; // 用户名
    nickname: string; // 用户昵称
    password: string; // 密码
    avatar: string; // 头像URL
    phone: string; // 手机号
    birthday: string; // 生日
    age: number; // 年龄
    gender: number; // 性别（0: 未知, 1: 男, 2: 女）
    biography: string; // 个人简介
    status: boolean; // 状态（0: 异常, 1: 正常）
    isOnline: boolean; // 是否在线
    posts: number; // 帖子数
    friendCount: number; // 好友数
    followCount: number; // 关注数
    followerCount: number; // 粉丝数
    rolesId: number; // 角色ID
    roles: string; // 角色
    createdTime: string; // 注册时间
    updatedTime: string; // 更新时间
}


/**
 * 主题
 */
export type Theme = 'ARTICLES' | 'ALBUMS' | 'VIDEOS' | 'NOTES' | 'COMMENTS' | 'REPLIES' | 'BARRAGES' | 'ALBUM_PHOTOS'

/**
 * 主题ID
 */
export enum ThemeID {
    ARTICLES = 1,
    ALBUMS = 2,
    VIDEOS = 3,
    NOTES = 4,
    COMMENTS = 5,
    REPLIES = 6,
    BARRAGES = 7,
    ALBUM_PHOTOS = 8
}


/**
 * 分类信息
 */
export interface Category {
    id: number; // 分类ID
    userId: number; // 分类所有者ID
    themeId: number; // 主题ID
    name: string; // 分类名称
    createdTime: string; // 创建时间
    updatedTime: string; // 更新时间
}


export interface Tag {
    id: number; // 标签ID
    name: string; //  标签名称
    slug: string;   // 标签别名
    count: number; // 标签使用数量
    status: number; // 状态（1:正常,0:禁用）
    createdTime: string; // 创建时间
    updatedTime: string; // 更新时间
}


/**
 * 文章信息
 */
export interface Article {
    id: number; // 文章ID
    userId: number; // 发布者用户ID
    avatar: string; // 发布者头像URL
    author: string; // 发布者昵称
    cover: string; // 文章封面URL
    title: string; // 文章标题
    description: string; // 文章描述
    content: string; // 文章内容
    categoryId: number; // 分类ID
    categoryName: string; // 分类名称
    pinned: boolean | number; // 是否置顶
    locked: boolean | number; // 是否锁定
    status: number; // 内容状态（0:封禁,1:审核通过,2:审核中,3:审核不通过）
    views: number; // 浏览量
    likes: number; // 点赞数
    shares: number; // 分享数
    comments: number; // 评论数
    tagsList: Tag[]; // 标签列表
    createdTime: string; // 发布时间
    updatedTime: string; // 更新时间
}


/**
 * 相册信息
 */
export interface Album {
    id: number
    categoryId: number
    categoryName: string
    ownerId: number
    cover: string
    name: string
    description: string
    views: number
    shares: number
    likes: number
    locked: boolean
    status: number; // 内容状态（0:封禁,1:审核通过,2:审核中,3:审核不通过）
    photoCount: number
    comments: number
    tagsList: Tag[]; // 标签列表
    createdTime: string
    updatedTime: string
}

/**
 * 图片信息
 */
export interface Photo {
    id: number;
    albumId: number;
    url: string;
    name: string;
    description: string;
    likes: number;
    createdTime: string;
    updatedTime: string;
}



/**
 * 视频信息
 */
export interface Video {
    id: number; // 视频ID
    createdTime: string; // 创建时间
    updatedTime: string; // 更新时间
    userId: number; // 发布者用户ID
    avatar: string; // 发布者头像URL
    nickname: string; // 发布者昵称
    biography: string; // 发布者简介
    categoryId: number; // 分类ID
    cover: string; // 视频封面URL
    title: string; // 视频标题
    description: string; // 视频描述
    duration: number; // 视频时长
    url: string; // 视频URL
    views: number; // 浏览量
    shares: number; // 分享数
    pinned: boolean; // 是否置顶
    locked: boolean;    // 是否锁定
    status: number; // 内容状态（0:封禁,1:审核通过,2:审核中,3:审核不通过）
    categoryName: string; // 视频分类名称
    likes: number; // 点赞数
    comments: number; // 评论数
    tagsList: Tag[]; // 标签列表
}


/**
 * 笔记信息
 */
export interface Note {
    id: number; // 笔记ID
    createdTime: string; // 发布时间
    updatedTime: string; // 更新时间
    userId: number; // 发布者用户ID
    publisher: string; // 发布者昵称
    avatar: string; // 发布者头像URL
    content: string; // 笔记内容
    status: number; // 内容状态（0:封禁,1:审核通过,2:审核中,3:审核不通过）
    pinned: boolean; // 是否置顶
    views: number; // 浏览量
    likes: number; // 点赞数
    shares: number; // 分享数
    comments: number; // 评论数
    attachmentsList: NoteAttachment[]; // 附件列表
    tagsList: Tag[]; // 标签列表
}

/**
 * 笔记附件信息
 */
export interface NoteAttachment {
    id: number; // 附件ID
    noteId: number; // 所属笔记ID
    url: string; // 访问URL
    type: string; // 附件类型
    createdTime: string; // 创建时间
}

/**
 * 弹幕信息
 */
export interface Barrage {
    id: number; // 弹幕ID
    userId: number; // 发送者用户ID
    nickname: string; // 发布者昵称
    avatar: string; // 发送者头像URL
    content: string; // 弹幕内容
    likes: number; // 点赞数
    status: number; // 内容状态（0:封禁,1:审核通过,2:审核中,3:审核不通过）
    createdTime: string; // 发送时间
}

/**
 * 评论信息
 */
export interface Comment {
    id: number; // 评论ID
    userId: number; // 发送者用户ID
    themeId: number; // 主题ID（文章ID/相册ID/说说ID）
    contentId: number; // 评论主题ID
    theme: string; // 所属主题（文章/相册/说说）
    avatar: string; // 发送者头像URL
    nickname: string; // 发布者昵称
    content: string; // 评论内容
    pinned: boolean; // 是否置顶
    likes: number; // 点赞数
    createdTime: string; // 发送时间
    replyCount: number;  // 回复数
    replies: Reply[]; // 回复列表
}

/**
 * 回复信息
 */
export interface Reply {
    id: number; // 回复ID
    commentId: number; // 评论ID
    parentReplyId: number; // 父回复ID
    replyNickname: string; // 被回复者昵称
    userId: number; // 发送者用户ID
    avatar: string; // 发送者头像URL
    nickname: string; // 发布者昵称
    content: string; // 回复内容
    likes: number; // 点赞数
    createdTime: string; //发送时间
}

/**
 * 个人日志信息
 */
export interface Vlog {
    id: number; // 日志ID
    userId: number; // 用户ID
    nickname: string; // 昵称
    avatar: string; // 用户头像
    content: string; // 内容
    createdTime: string; // 创建时间
    updatedTime: string; // 更新时间
}

/**
 * 操作日志
 */
export interface OperationLog {
    id: number; // 日志ID
    userId: number; // 事件操作用户ID
    nickname: string; // 昵称
    avatar: string; // 用户头像
    eventType: string; // 事件类型
    ipAddress: string; // 操作者IP地址
    module: string; // 事件模块
    eventDescription: string; // 事件描述
    createdTime: string; // 事件发生时间
}

/**
 * 访客记录
 */
export interface VisitorRecord {
    id: number; // 记录ID
    userId: number; // 访客ID
    ipAddress: string; // 访客IP地址
    userAgent: string; // 访客UserAgent
    city: string; // 访客城市
    province: string; // 访客省份
    latitude: string; // 访客纬度
    longitude: string; // 访客经度
    visitor: string; // 访客昵称
    avatar: string; // 访客头像URL
    themeId: number; // 到访主题ID
    firstVisitTime: string; // 首次访问时间
    lastVisitTime: string; // 最后访问时间
}



/**
 * 公告信息
 */
export interface Announcement {
    id: number; // 公告ID
    userId: number; // 发布者用户ID
    title: string; // 公告标题
    content: string; // 公告内容
    pinned: boolean; // 是否置顶
    popup: boolean; // 是否弹窗
    firstVisitNotice: boolean; // 是否首次访问通知
    nickname: string; // 发布者昵称
    avatar: string; // 发布者头像URL
    createdTime: string; // 创建时间
    updatedTime: string; // 更新时间
}

/**
 * 文件信息
 */
export interface FileInfo {
    id: number;
    userId: number;
    nickname: string;
    avatar: string;
    path: string; // 文件路径
    filename: string; // 文件名
    originalName: string; // 原文件名
    url: string; // 文件访问URL
    type: string; // 文件类型
    createdTime: string;
}

/**
 * 反馈信息
 */
export interface Feedback {
    feedbackId: number; //反馈ID
    userId?: number; //用户ID
    feedbackType: number; // 反馈类型：1-建议 2-问题 3-其它
    feedbackChannel: number; //反馈渠道：1-APP 2-网站 3-客服电话 4-邮箱  5-其他
    title: string; //标题，简要描述反馈内容
    content: string; //反馈详细内容
    contactInfo: string; // 联系方式，如邮箱或手机号
    status: number; //状态：1-待处理，2-处理中，3-已解决，4-已拒绝
    priority: number; //优先级：1-低，2-中，3-高，4-紧急
    attachmentsList: FeedbackAttachment[]; //反馈附件列表
    response?: string; // 处理回复
    createdTime: string; //创建时间
    updatedTime: string; //更新时间
    processedTime?: string; //处理完成时间
}

/**
 * 反馈附件信息
 */
export interface FeedbackAttachment {
    attachmentId: number; // 附件ID
    feedbackId: number; // 反馈ID
    name: string; // 文件名
    path: string; // 文件路径
    url: string; // 文件访问URL
    type: string; // 文件类型
    size: number; // 文件大小
    createdTime: string; // 创建时间
}

/**
 * 个人信息
 */
export interface PersonalInfo {
    id: number; // 个人信息ID
    createdTime: string; // 创建时间
    updatedTime: string; // 更新时间
    personalResume: string; // 个人简历
    experience: string; // 个人经历
    detail: string; // 个人详情
    nickname: string; // 昵称
    avatar: string; // 头像URL
}

/**
 * 联系方式
 */
export interface ContactInfo {
    id: number; // 联系方式ID
    createdTime: string; // 创建时间
    updatedTime: string; // 更新时间
    icon: string; // 图标URL
    name: string; // 联系方式名称
    contact: string; // 联系方式
}

/**
 * 其它信息
 */
export interface OtherInfo {
    id: number; // 其它信息ID
    createdTime: string; // 创建时间
    updatedTime: string; // 更新时间
    image: string; // 图标URL
    title: string; // 其它信息名称
    detail: string; // 其它信息内容
}

/**
 * 个人简历信息
 */
export interface ResumeInfo extends PersonalInfo {
    contacts: ContactInfo[]; // 联系方式
    works: OtherInfo[]; // 项目经历
    webStories: OtherInfo[]; // 网站故事
}