import { Controller, Get, UseGuards, Patch, Body, Request, Post, UseInterceptors, UploadedFile } from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(AuthGuard('jwt'))
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  async getProfile(@Request() req: any) {
    return this.usersService.findById(req.user.userId);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch('me')
  async updateProfile(@Request() req: any, @Body() body: any) {
    // Prevent updating critical fields like password or role directly here if needed
    // For now, allow updating bio, avatarUrl, theme, scale
    const { bio, avatarUrl, theme, scale, username, phone } = body;
    return this.usersService.update(req.user.userId, { bio, avatarUrl, theme, scale, username, phone });
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('avatar')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/avatars',
      filename: (req: any, file: any, cb: any) => {
        const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
        return cb(null, `${randomName}${extname(file.originalname)}`);
      }
    })
  }))
  async uploadAvatar(@Request() req: any, @UploadedFile() file: any) {
    const avatarUrl = `http://localhost:3000/uploads/avatars/${file.filename}`;
    await this.usersService.update(req.user.userId, { avatarUrl });
    return { avatarUrl };
  }
}
