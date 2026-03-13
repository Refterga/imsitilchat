"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const chat_service_1 = require("./chat.service");
let ChatGateway = class ChatGateway {
    chatService;
    server;
    activeUsers = new Map();
    constructor(chatService) {
        this.chatService = chatService;
    }
    handleConnection(client) {
    }
    handleDisconnect(client) {
    }
    handleJoin(client, payload) {
        this.activeUsers.set(payload.userId, client.id);
    }
    async handleMessage(payload) {
        const savedMessage = await this.chatService.saveMessage(payload.content, payload.senderId, payload.receiverId, payload.type, payload.mediaUrl);
        const receiverSocketId = this.activeUsers.get(payload.receiverId);
        if (receiverSocketId) {
            this.server.to(receiverSocketId).emit('newMessage', savedMessage);
        }
        return savedMessage;
    }
    async handleEditMessage(payload) {
        const updatedMessage = await this.chatService.editMessage(payload.messageId, payload.content);
        if (!updatedMessage)
            return;
        const senderSocketId = this.activeUsers.get(updatedMessage.senderId);
        const receiverSocketId = this.activeUsers.get(updatedMessage.receiverId);
        if (senderSocketId)
            this.server.to(senderSocketId).emit('messageUpdated', updatedMessage);
        if (receiverSocketId)
            this.server.to(receiverSocketId).emit('messageUpdated', updatedMessage);
        return updatedMessage;
    }
    async handleDeleteMessage(payload) {
        const deletedMessage = await this.chatService.deleteMessage(payload.messageId);
        if (!deletedMessage)
            return;
        const senderSocketId = this.activeUsers.get(deletedMessage.senderId);
        const receiverSocketId = this.activeUsers.get(deletedMessage.receiverId);
        if (senderSocketId)
            this.server.to(senderSocketId).emit('messageDeleted', deletedMessage);
        if (receiverSocketId)
            this.server.to(receiverSocketId).emit('messageDeleted', deletedMessage);
        return deletedMessage;
    }
};
exports.ChatGateway = ChatGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], ChatGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('join'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], ChatGateway.prototype, "handleJoin", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('sendMessage'),
    __param(0, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleMessage", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('editMessage'),
    __param(0, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleEditMessage", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('deleteMessage'),
    __param(0, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleDeleteMessage", null);
exports.ChatGateway = ChatGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({ cors: { origin: '*' } }),
    __metadata("design:paramtypes", [chat_service_1.ChatService])
], ChatGateway);
//# sourceMappingURL=chat.gateway.js.map