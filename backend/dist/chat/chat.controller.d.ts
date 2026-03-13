import { ChatService } from './chat.service';
export declare class ChatController {
    private chatService;
    constructor(chatService: ChatService);
    getHistory(req: any, otherUserId: string): Promise<import("./message.entity").Message[]>;
    uploadVideo(file: Express.Multer.File): Promise<{
        videoUrl: string;
    }>;
    uploadAttachment(file: Express.Multer.File): Promise<{
        fileUrl: string;
        type: string;
        originalName: string;
    }>;
}
