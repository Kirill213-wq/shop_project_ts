import type { NewUser, User } from "./entity";

export interface UserRepository {
    create(user: NewUser): Promise<User>;
    findById(id: number): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
}