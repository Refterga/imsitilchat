import { Controller, Get, UseGuards, Request, Query, Post, UseInterceptors, UploadedFile } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ChatService } from './chat.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('chat')
@UseGuards(AuthGuard('jwt'))
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Get('history')
  async getHistory(@Request() req: any, @Query('userId') otherUserId: string) {
    // req.user.userId comes from JwtStrategy
    return this.chatService.getMessages(req.user.userId, Number(otherUserId));
  }

  @Post('video')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/videos',
      filename: (req, file, cb) => {
        const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
        return cb(null, `${randomName}${extname(file.originalname) || '.webm'}`);
      }
    })
  }))
  async uploadVideo(@UploadedFile() file: Express.Multer.File) {
    const videoUrl = `http://localhost:3000/uploads/videos/${file.filename}`;
    return { videoUrl };
  }

  @Post('attachment')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/attachments',
      filename: (req, file, cb) => {
        const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
        return cb(null, `${randomName}${extname(file.originalname)}`);
      }
    })
  }))
  async uploadAttachment(@UploadedFile() file: Express.Multer.File) {
    const fileUrl = `http://localhost:3000/uploads/attachments/${file.filename}`;
    // Determine type based on mimetype
    let type = 'file';
    if (file.mimetype.startsWith('image/')) {
      type = 'image';
    } else if (file.mimetype.startsWith('video/')) {
      type = 'video';
    }
    
    return { fileUrl, type, originalName: file.originalname };
  }
}
