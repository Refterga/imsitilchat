export declare enum UserRole {
    USER = "user",
    ADMIN = "admin"
}
export declare class User {
    id: number;
    username: string;
    passwordHash: string;
    role: UserRole;
    createdAt: Date;
    bio: string | null;
    avatarUrl: string | null;
    phone: string | null;
    theme: string;
    scale: number;
}
