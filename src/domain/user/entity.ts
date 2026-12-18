export type UserRole = "USER" | "ADMIN"

export interface User {
    id: number;
    email: string;
    passwordHash: string;
    firstName: string | null;
    lastName: string | null;
    role: UserRole;
    phone?: string;
    createdAt: Date;
    updatedAt: Date;
}

export type PublicUser = Omit<User, "passwordHash">;

export interface NewUser {
    email:string;
    passwordHash: string;
    firstName?: string | null;
    lastName?: string | null;
    phone?: string | null;
    role?: UserRole;
}