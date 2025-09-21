/**
 * WebSocket消息类型定义
 */

// 通用WebSocket消息包装接口
interface WebSocketMessageDTO {
  /**
   * 消息类型
   * private_message: 私聊消息
   * group_message: 群聊消息
   * notification: 通知消息
   * user_status: 用户状态变化
   * typing: 正在输入状态
   * read_receipt: 消息已读回执
   * system_message: 系统消息
   */
  type: 'private_message' | 'group_message' | 'notification' | 'user_status' | 'typing' | 'read_receipt' | 'system_message';

  /**
   * 消息分类
   * chat: 私聊消息
   * group_chat: 群聊消息
   * notification: 通知消息
   * system: 系统消息
   */
  category: 'chat' | 'group_chat' | 'notification' | 'system';

  /**
   * 消息唯一标识
   */
  id: string;

  /**
   * 消息时间戳
   */
  timestamp: string; // ISO 8601 format: 2025-08-31T16:24:14.123Z

  /**
   * 消息内容（根据消息类型不同而不同）
   */
  data: MessageData;
}

type MessageData = PrivateMessageDataDTO | GroupMessageDataDTO | NotificationDataDTO | UserStatusDataDTO | TypingDataDTO | ReadReceiptDataDTO | SystemMessageDataDTO;

// 私聊消息数据接口
interface PrivateMessageDataDTO {
  /**
   * 发送者信息
   */
  from: UserInfo;

  /**
   * 接收者信息
   */
  to: UserInfo;

  /**
   * 消息内容
   */
  content: MessageContent;
}

// 群聊消息数据接口
interface GroupMessageDataDTO {
  /**
   * 发送者信息
   */
  from: UserInfo;

  /**
   * 群组信息
   */
  group: GroupInfo;

  /**
   * 消息内容
   */
  content: MessageContent;
}

// 通知消息数据接口
interface NotificationDataDTO {
  /**
   * 通知类型
   * system: 系统通知
   * reply: 回复通知
   * like: 点赞通知
   * follow: 关注通知
   * mention: 提及通知
   */
  notificationType: string;

  /**
   * 通知标题
   */
  title: string;

  /**
   * 通知内容
   */
  content: string;

  /**
   * 操作信息
   */
  action: ActionInfo;

  /**
   * 发送者信息
   */
  sender: UserInfo;
}

// 用户状态消息数据接口
interface UserStatusDataDTO {
  /**
   * 用户ID
   */
  userId: number;

  /**
   * 用户状态: online, offline, away
   */
  status: string;

  /**
   * 状态详情
   */
  details: StatusDetails;
}

// 正在输入状态消息数据接口
interface TypingDataDTO {
  /**
   * 发送者信息
   */
  from: UserInfo;

  /**
   * 接收者信息
   */
  to: UserInfo;

  /**
   * 动作类型: start, stop
   */
  action: string;

  /**
   * 目标类型: private, group_{groupId}
   */
  target: string;
}

// 消息已读回执数据接口
interface ReadReceiptDataDTO {
  /**
   * 阅读者信息
   */
  reader: UserInfo;

  /**
   * 已读消息ID列表
   */
  messageIds: string[];

  /**
   * 会话信息
   */
  conversation: ConversationInfo;
}

// 系统消息数据接口
interface SystemMessageDataDTO {
  /**
   * 消息级别: info, warning, error, critical
   */
  level: string;

  /**
   * 消息标题
   */
  title: string;

  /**
   * 消息内容
   */
  content: string;

  /**
   * 操作信息
   */
  action: ActionInfo;
}

// 用户信息子接口
interface UserInfo {
  userId: number;
  username: string;
  avatar: string;
}

// 消息内容子接口
interface MessageContent {
  /**
   * 内容类型: text, image, file
   */
  type: 'text' | 'image' | 'file';

  /**
   * 文本内容（当type为text时使用）
   */
  text: string;

  /**
   * 媒体信息（当type为image或file时使用）
   */
  media?: MediaInfo;
}

// 媒体信息子接口
interface MediaInfo {
  url: string;
  name: string;
  size: number;
}

// 群组信息子接口
interface GroupInfo {
  groupId: number;
  groupName: string;
}

// 操作信息子接口
interface ActionInfo {
  /**
   * 操作类型: url, postId, userId
   */
  type: string;

  /**
   * 操作目标
   */
  target: string;
}

// 状态详情子接口
interface StatusDetails {
  /**
   * 最后在线时间
   */
  lastSeen: string; // ISO 8601 format
}

// 会话信息子接口
interface ConversationInfo {
  /**
   * 会话类型: private, group
   */
  type: string;

  /**
   * 会话ID
   */
  id: number;
}