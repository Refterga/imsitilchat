import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { User } from '../users/user.entity';
export declare class AuthService {
    private usersService;
    private jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    validateUser(username: string, pass: string): Promise<any>;
    login(user: User): Promise<{
        access_token: string;
        user: {
            id: number;
            username: string;
            role: import("../users/user.entity").UserRole;
            createdAt: Date;
            bio: string | null;
            avatarUrl: string | null;
            phone: string | null;
            theme: string;
            scale: number;
        };
    }>;
    register(username: string, pass: string, phone: string): Promise<{
        id: number;
        username: string;
        role: import("../users/user.entity").UserRole;
        createdAt: Date;
        bio: string | null;
        avatarUrl: string | null;
        phone: string | null;
        theme: string;
        scale: number;
    }>;
}
