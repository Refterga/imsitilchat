import { Repository } from 'typeorm';
import { Message } from './message.entity';
export declare class ChatService {
    private messageRepository;
    constructor(messageRepository: Repository<Message>);
    saveMessage(content: string, senderId: number, receiverId: number, type?: string, mediaUrl?: string | null): Promise<Message>;
    editMessage(id: number, content: string): Promise<Message | null>;
    deleteMessage(id: number): Promise<Message | null>;
    getMessages(user1Id: number, user2Id: number): Promise<Message[]>;
}
