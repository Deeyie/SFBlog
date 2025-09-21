import { useAuthStore } from "@/stores/auth";

// 例如在 API 配置文件中
const WS_URL = import.meta.env.VITE_APP_WEBSOCKET_URL

class ChatWebSocket {
    private socket: WebSocket | null = null;
    private isConnectedFlag: boolean = false;


    /**
 * 初始化 WebSocket 连接
 * @param initialData 连接建立后发送的初始数据（可选）
 */
    connect(initialData?: string | object) {
        // 先断开已存在的连接
        if (this.socket) {
            this.disconnect();
        }

        // 获取认证信息
        const platform = import.meta.env.VITE_APP_PLATFORM;
        const authStore = useAuthStore();

        // WebSocket不支持直接设置header，将认证信息作为URL参数传递
        const params = new URLSearchParams();
        params.append('X-Request-Source', platform);


        const queryString = params.toString() ? `?${params.toString()}` : '';
        const url = `${WS_URL}/chat/${authStore.user?.id}${queryString}`;

        this.socket = new WebSocket(url);

        this.socket.onopen = () => {
            console.log('连接已建立');
            this.isConnectedFlag = true;

            if (initialData) {
                this.send(initialData);
            }
        };

        this.socket.onclose = () => {
            console.log('连接已断开');
            this.isConnectedFlag = false;
        };

        this.socket.onerror = (error) => {
            console.error('连接错误:', error);
            this.isConnectedFlag = false;
        };

        this.socket.onmessage = (res) => {
            try {
                const data = JSON.parse(res.data) as WebSocketMessageDTO;
                switch (data.type) {
                    case 'private_message':
                        this.handleChatMessage(data.data as PrivateMessageDataDTO);
                        break;
                    case 'notification':
                        this.handleMessageAck(data.data as NotificationDataDTO);
                        break;
                    case 'user_status':
                        this.handleUserOnline(data.data as UserStatusDataDTO);
                        break;
                    case 'typing':
                        this.handleUserOffline(data.data as TypingDataDTO);
                        break;
                    default:
                        console.warn('未知的消息类型:', data.type);
                }
            } catch (error) {
                console.error('错误的消息格式:', error);
            }
        };
    }

    /**
     * 检查 WebSocket 是否已连接
     */
    isConnected(): boolean {
        return this.isConnectedFlag && this.socket?.readyState === WebSocket.OPEN;
    }


    private handleChatMessage(message: PrivateMessageDataDTO) {
        const chatCallbacks = this.getEventCallbacks('CHAT');
        chatCallbacks.forEach(callback => callback(message));
    }

    private handleMessageAck(message: NotificationDataDTO) {
        const ackCallbacks = this.getEventCallbacks('ACK');
        ackCallbacks.forEach(callback => callback(message));
    }

    private handleUserOnline(message: UserStatusDataDTO) {
        const onlineCallbacks = this.getEventCallbacks('ONLINE');
        onlineCallbacks.forEach(callback => callback(message));
    }

    private handleUserOffline(message: TypingDataDTO) {
        const offlineCallbacks = this.getEventCallbacks('OFFLINE');
        offlineCallbacks.forEach(callback => callback(message));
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
    onChatMessage(callback: (message: any) => void) {
        this.getEventCallbacks('CHAT').push(callback);
    }

    /**
     * 取消监听聊天消息
     * @param callback 要取消的回调函数
     */
    offChatMessage(callback: (message: any) => void) {
        const callbacks = this.eventCallbacks['CHAT'];
        if (callbacks) {
            const index = callbacks.indexOf(callback as any);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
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
            this.isConnectedFlag = false;
        }
    }

    /**
     * 发送消息
     * @param data 要发送的数据
     */
    send(data: string | object) {
        if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
            console.error('WebSocket 未连接或连接未就绪');
            return;
        }

        // 如果是对象，转换为JSON字符串
        const message = typeof data === 'string' ? data : JSON.stringify(data);

        try {
            this.socket.send(message);
            console.log('消息发送成功');
        } catch (err) {
            console.error('消息发送失败:', err);
        }
    }
}

export const contactor = new ChatWebSocket();