import { WebSocketGateway, WebSocketServer, SubscribeMessage, OnGatewayConnection, OnGatewayDisconnect, ConnectedSocket, MessageBody } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';

@WebSocketGateway({ cors: { origin: '*' } })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  
  private activeUsers = new Map<number, string>();

  constructor(private chatService: ChatService) {}

  handleConnection(client: Socket) {
    // console.log('Client connected:', client.id);
  }

  handleDisconnect(client: Socket) {
    // Cleanup logic if needed
  }

  @SubscribeMessage('join')
  handleJoin(@ConnectedSocket() client: Socket, @MessageBody() payload: { userId: number }) {
    this.activeUsers.set(payload.userId, client.id);
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(@MessageBody() payload: { senderId: number, receiverId: number, content: string, type?: string, mediaUrl?: string }) {
    const savedMessage = await this.chatService.saveMessage(payload.content, payload.senderId, payload.receiverId, payload.type, payload.mediaUrl);
    
    const receiverSocketId = this.activeUsers.get(payload.receiverId);
    if (receiverSocketId) {
      this.server.to(receiverSocketId).emit('newMessage', savedMessage);
    }
    
    return savedMessage;
  }

  @SubscribeMessage('editMessage')
  async handleEditMessage(@MessageBody() payload: { messageId: number, content: string }) {
    const updatedMessage = await this.chatService.editMessage(payload.messageId, payload.content);
    if (!updatedMessage) return;

    const senderSocketId = this.activeUsers.get(updatedMessage.senderId);
    const receiverSocketId = this.activeUsers.get(updatedMessage.receiverId);

    if (senderSocketId) this.server.to(senderSocketId).emit('messageUpdated', updatedMessage);
    if (receiverSocketId) this.server.to(receiverSocketId).emit('messageUpdated', updatedMessage);
    
    return updatedMessage;
  }

  @SubscribeMessage('deleteMessage')
  async handleDeleteMessage(@MessageBody() payload: { messageId: number }) {
    const deletedMessage = await this.chatService.deleteMessage(payload.messageId);
    if (!deletedMessage) return;

    const senderSocketId = this.activeUsers.get(deletedMessage.senderId);
    const receiverSocketId = this.activeUsers.get(deletedMessage.receiverId);

    if (senderSocketId) this.server.to(senderSocketId).emit('messageDeleted', deletedMessage);
    if (receiverSocketId) this.server.to(receiverSocketId).emit('messageDeleted', deletedMessage);

    return deletedMessage;
  }
}
