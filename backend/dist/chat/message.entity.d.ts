import { User } from '../users/user.entity';
export declare class Message {
    id: number;
    content: string;
    sender: User;
    senderId: number;
    receiver: User;
    receiverId: number;
    isEdited: boolean;
    deletedAt: Date | null;
    type: string;
    mediaUrl: string | null;
    createdAt: Date;
}
