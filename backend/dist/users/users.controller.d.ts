import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(): Promise<import("./user.entity").User[]>;
    getProfile(req: any): Promise<import("./user.entity").User | null>;
    updateProfile(req: any, body: any): Promise<import("./user.entity").User | null>;
    uploadAvatar(req: any, file: any): Promise<{
        avatarUrl: string;
    }>;
}
