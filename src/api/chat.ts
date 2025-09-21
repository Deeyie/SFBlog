import request from '@/utils/request';
import { ResponseResult } from '@/types';
import io, { Socket } from 'socket.io-client';

export interface ChatMessageDTO {
    messageId: number;
    senderId: number;
    receiverId: number;
    messageType: number; // 1=文本，2=图片，3=文件
    content: string;
    messageStatus: number; // 0=未读，1=已读，2=已撤回
    sendTime: Date;
    readTime: Date;

    // 发送者信息
    senderName: string;
    senderAvatar: string;

    // 是否是自己发送的消息
    isMine: boolean;
}

export interface ChatSessionDTO {
    sessionId: number;
    userId: number;
    targetId: number;
    sessionType: number; // 1=单聊，2=群聊
    unreadCount: number;
    lastActiveTime: Date;

    // 会话对象信息
    targetName: string;
    targetAvatar: string;

    // 最后一条消息
    lastMessage: string;
    lastMessageId: number;
    lastMessageType: number;
}

const chatApi = {
    /**
     * 发送消息
     * @param message 聊天消息对象
     * @returns 发送结果
     */
    async sendMessage(message: ChatMessageDTO): Promise<ResponseResult<ChatMessageDTO>> {
        return request.post('/chat/message', message, {
            headers: {
                'Content-Type': 'application/json'
            },
            meta: {
                requiresLogin: true,
            }
        });
    },

    /**
     * 标记消息已读
     * @param messageId 消息 ID
     * @returns 操作结果
     */
    async markMessageRead(messageId: number): Promise<ResponseResult<void>> {
        return request.put(`/chat/message/${messageId}/read`, null, {
            meta: {
                requiresLogin: true,
            }
        });
    },

    /**
     * 撤回消息
     * @param messageId 消息 ID
     * @param userId 用户 ID
     * @returns 操作结果
     */
    async recallMessage(messageId: number, userId: number): Promise<ResponseResult<void>> {
        return request.put(`/chat/message/${messageId}/recall`, null, {
            params: { userId },
            meta: {
                requiresLogin: true,
            }
        });
    },

    /**
     * 获取历史消息
     * @param userId 用户 ID
     * @param friendId 好友 ID
     * @param page 页码，可选
     * @param size 每页数量，可选
     * @returns 历史消息列表
     */
    async getHistoryMessages(
        userId: number,
        friendId: number,
        page?: number,
        size?: number
    ): Promise<ResponseResult<ChatMessageDTO[]>> {
        const params = { userId, friendId, page, size };
        return request.get('/chat/message/history', {
            params,
            meta: {
                requiresLogin: true,
            }
        });
    },

    /**
     * 获取会话列表
     * @param userId 用户 ID
     * @returns 会话列表
     */
    async getSessionList(userId: number): Promise<ResponseResult<ChatSessionDTO[]>> {
        return request.get(`/chat/session?userId=${userId}`, {
            meta: {
                requiresLogin: true,
            }
        });
    },

    /**
     * 获取会话详情
     * @param sessionId 会话 ID
     * @param userId 用户 ID
     * @returns 会话详情
     */
    async getSessionDetail(sessionId: number, userId: number): Promise<ResponseResult<ChatSessionDTO>> {
        return request.get(`/chat/session/${sessionId}`, {
            params: { userId },
            meta: {
                requiresLogin: true,
            }
        });
    },

    /**
     * 标记会话已读
     * @param sessionId 会话 ID
     * @returns 操作结果
     */
    async markSessionRead(sessionId: number): Promise<ResponseResult<void>> {
        return request.put(`/chat/session/${sessionId}/read`, null, {
            meta: {
                requiresLogin: true,
            }
        });
    }
};

// WebSocket 连接管理
// class ChatWebSocket {
//     private socket: Socket | null = null;

//     /**
//      * 初始化 WebSocket 连接
//      */
//     connect() {
//         this.socket = io(`ws://localhost:8080/ws/chat`, {
//             transports: ['websocket', 'polling']
//         });

//         this.socket.on('connect', () => {
//             console.log('WebSocket connected');
//         });

//         this.socket.on('disconnect', () => {
//             console.log('WebSocket disconnected');
//         });
//     }

//     /**
//      * 监听聊天消息
//      * @param callback 消息处理回调函数
//      */
//     onChatMessage(callback: (message: ChatMessageDTO) => void) {
//         if (this.socket) {
//             this.socket.on('CHAT', callback);
//         }
//     }

//     /**
//      * 监听消息确认
//      * @param callback 确认处理回调函数
//      */
//     onMessageAck(callback: (messageId: number) => void) {
//         if (this.socket) {
//             this.socket.on('ACK', callback);
//         }
//     }

//     /**
//      * 监听用户上线
//      * @param callback 上线处理回调函数
//      */
//     onUserOnline(callback: (userId: number) => void) {
//         if (this.socket) {
//             this.socket.on('ONLINE', callback);
//         }
//     }

//     /**
//      * 监听用户离线
//      * @param callback 离线处理回调函数
//      */
//     onUserOffline(callback: (userId: number) => void) {
//         if (this.socket) {
//             this.socket.on('OFFLINE', callback);
//         }
//     }

//     /**
//      * 断开 WebSocket 连接
//      */
//     disconnect() {
//         if (this.socket) {
//             this.socket.disconnect();
//             this.socket = null;
//         }
//     }
// }

class ChatWebSocket {
    private socket: WebSocket | null = null;

    /**
     * 初始化 WebSocket 连接
     */
    connect() {
        this.socket = new WebSocket('ws://localhost:8080/ws/chat');

        this.socket.onopen = () => {
            console.log('WebSocket connected');
        };

        this.socket.onclose = () => {
            console.log('WebSocket disconnected');
        };

        this.socket.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        this.socket.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                switch (data.type) {
                    case 'CHAT':
                        this.handleChatMessage(data.message);
                        break;
                    case 'ACK':
                        this.handleMessageAck(data.messageId);
                        break;
                    case 'ONLINE':
                        this.handleUserOnline(data.userId);
                        break;
                    case 'OFFLINE':
                        this.handleUserOffline(data.userId);
                        break;
                    default:
                        console.warn('Unknown message type:', data.type);
                }
            } catch (error) {
                console.error('Error parsing WebSocket message:', error);
            }
        };
    }

    private handleChatMessage(message: ChatMessageDTO) {
        // 模拟 socket.io 的事件监听
        const chatCallbacks = this.getEventCallbacks('CHAT');
        chatCallbacks.forEach(callback => callback(message));
    }

    private handleMessageAck(messageId: number) {
        const ackCallbacks = this.getEventCallbacks('ACK');
        ackCallbacks.forEach(callback => callback(messageId));
    }

    private handleUserOnline(userId: number) {
        const onlineCallbacks = this.getEventCallbacks('ONLINE');
        onlineCallbacks.forEach(callback => callback(userId));
    }

    private handleUserOffline(userId: number) {
        const offlineCallbacks = this.getEventCallbacks('OFFLINE');
        offlineCallbacks.forEach(callback => callback(userId));
    }

    private eventCallbacks: { [eventName: string]: Function[] } = {};

    private getEventCallbacks(eventName: string): Function[] {
        if (!this.eventCallbacks[eventName]) {
            this.eventCallbacks[eventName] = [];
        }
        return this.eventCallbacks[eventName];
    }

    /**
     * 监听聊天消息
     * @param callback 消息处理回调函数
     */
    onChatMessage(callback: (message: ChatMessageDTO) => void) {
        this.getEventCallbacks('CHAT').push(callback);
    }

    /**
     * 监听消息确认
     * @param callback 确认处理回调函数
     */
    onMessageAck(callback: (messageId: number) => void) {
        this.getEventCallbacks('ACK').push(callback);
    }

    /**
     * 监听用户上线
     * @param callback 上线处理回调函数
     */
    onUserOnline(callback: (userId: number) => void) {
        this.getEventCallbacks('ONLINE').push(callback);
    }

    /**
     * 监听用户离线
     * @param callback 离线处理回调函数
     */
    onUserOffline(callback: (userId: number) => void) {
        this.getEventCallbacks('OFFLINE').push(callback);
    }

    /**
     * 断开 WebSocket 连接
     */
    disconnect() {
        if (this.socket) {
            this.socket.close();
            this.socket = null;
        }
    }
}

export { chatApi, ChatWebSocket };