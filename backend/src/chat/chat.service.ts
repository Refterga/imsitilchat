import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from './message.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
  ) {}

  async saveMessage(content: string, senderId: number, receiverId: number, type: string = 'text', mediaUrl: string | null = null): Promise<Message> {
    const newMessage = this.messageRepository.create({ content, senderId, receiverId, type, mediaUrl });
    const savedMessage = await this.messageRepository.save(newMessage);
    const message = await this.messageRepository.findOne({ where: { id: savedMessage.id }, relations: ['sender', 'receiver'] });
    if (!message) {
      throw new Error('Failed to retrieve saved message');
    }
    return message;
  }

  async editMessage(id: number, content: string): Promise<Message | null> {
    await this.messageRepository.update(id, { content, isEdited: true });
    return this.messageRepository.findOne({ where: { id }, relations: ['sender', 'receiver'] });
  }

  async deleteMessage(id: number): Promise<Message | null> {
    const message = await this.messageRepository.findOne({ where: { id }, relations: ['sender', 'receiver'] });
    if (message) {
      await this.messageRepository.update(id, { deletedAt: new Date() });
      message.deletedAt = new Date(); // Update local object to return
      return message;
    }
    return null;
  }

  async getMessages(user1Id: number, user2Id: number): Promise<Message[]> {
    return this.messageRepository.find({
      where: [
        { senderId: user1Id, receiverId: user2Id },
        { senderId: user2Id, receiverId: user1Id },
      ],
      order: { createdAt: 'ASC' },
      relations: ['sender', 'receiver'],
    });
  }
}
