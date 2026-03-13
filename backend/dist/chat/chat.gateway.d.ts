import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
export declare class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private chatService;
    server: Server;
    private activeUsers;
    constructor(chatService: ChatService);
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleJoin(client: Socket, payload: {
        userId: number;
    }): void;
    handleMessage(payload: {
        senderId: number;
        receiverId: number;
        content: string;
        type?: string;
        mediaUrl?: string;
    }): Promise<import("./message.entity").Message>;
    handleEditMessage(payload: {
        messageId: number;
        content: string;
    }): Promise<import("./message.entity").Message | undefined>;
    handleDeleteMessage(payload: {
        messageId: number;
    }): Promise<import("./message.entity").Message | undefined>;
}
