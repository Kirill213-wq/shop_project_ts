import type { RefreshSessionRepositoryContract } from "../../domain/refresh-session/repository";
import type { PublicUser } from "../../domain/user/entity";
import type { UserRepositoryContract } from "../../domain/user/repository";

export interface UserTokens {
	accessToken: string;
	refreshToken: string;
}

export interface TokenServiceContract {
    hashRefreshToken(refreshToken: string): unknown;
	signAccessToken(userId: number): string;
	signRefreshToken(userId: number): string;
	verifyAccessToken(token: string): number;
	verifyRefreshToken(token: string): number;
	hash(token: string): string;
    //sighResetPasswordToken(userId: number): string;
    //verifyResetPasswordToken(token: string): number; может надо будет до конца не убираю - Сенников
	signEmailVerificationToken(pendingId: number): string;
	verifyEmailVerifivationToken(token: number): number;
}

export interface RegisterInput {
	email: string;
	password: string;
}

export interface LoginInput {
	email: string;
	password: string;
}

export interface AuthResult {
	user: PublicUser;
	token: UserTokens;
}


export interface UserServiceContract {
    register(input: RegisterInput): Promise<AuthResult>;
    login(input: LoginInput): Promise<AuthResult>;
    logout(userId: number): Promise<void>;
    refresh(refreshToken: string): Promise<AuthResult>;
    verifyEmail(token: string): Promise<void>;
    resendVerificationEmail(email: string): Promise<void>;
    me(userId: number): Promise<PublicUser>;
}

export type AuthService = UserServiceContract;

export interface UserServiceDependencies {
	repository: UserRepositoryContract,
	refreshSessionRepository: RefreshSessionRepositoryContract,
	passwordHasher: PasswordHasherContract,
	tokenHasher: TokenServiceContract
}

export interface PasswordHasherContract {
	hashPassword: (password: string) => Promise<string>;
	verifyPassword: (hash: string, password: string) => Promise<boolean>;
}