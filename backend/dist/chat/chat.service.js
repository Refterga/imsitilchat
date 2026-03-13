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
exports.ChatService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const message_entity_1 = require("./message.entity");
let ChatService = class ChatService {
    messageRepository;
    constructor(messageRepository) {
        this.messageRepository = messageRepository;
    }
    async saveMessage(content, senderId, receiverId, type = 'text', mediaUrl = null) {
        const newMessage = this.messageRepository.create({ content, senderId, receiverId, type, mediaUrl });
        const savedMessage = await this.messageRepository.save(newMessage);
        const message = await this.messageRepository.findOne({ where: { id: savedMessage.id }, relations: ['sender', 'receiver'] });
        if (!message) {
            throw new Error('Failed to retrieve saved message');
        }
        return message;
    }
    async editMessage(id, content) {
        await this.messageRepository.update(id, { content, isEdited: true });
        return this.messageRepository.findOne({ where: { id }, relations: ['sender', 'receiver'] });
    }
    async deleteMessage(id) {
        const message = await this.messageRepository.findOne({ where: { id }, relations: ['sender', 'receiver'] });
        if (message) {
            await this.messageRepository.update(id, { deletedAt: new Date() });
            message.deletedAt = new Date();
            return message;
        }
        return null;
    }
    async getMessages(user1Id, user2Id) {
        return this.messageRepository.find({
            where: [
                { senderId: user1Id, receiverId: user2Id },
                { senderId: user2Id, receiverId: user1Id },
            ],
            order: { createdAt: 'ASC' },
            relations: ['sender', 'receiver'],
        });
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(message_entity_1.Message)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ChatService);
//# sourceMappingURL=chat.service.js.map