import type { NewUser, User } from "./entity";

export interface UserRepositoryContract {
    createUser(arg0: { email: string; passwordHash: string; }): unknown;
    getUserByEmail(email: string): unknown;
    getUserById(userId: number): unknown;
    create(user: NewUser): Promise<User>;
    findById(id: number): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
}