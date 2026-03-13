import { AuthService } from './auth.service';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(body: any): Promise<{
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
    register(body: any): Promise<{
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
    getProfile(req: any): any;
}
