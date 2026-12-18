import type { RefreshSessionRepositoryContract } from "../../domain/refresh-session/repository";
import type { PublicUser } from "../../domain/user/entity";
import type { UserRepositoryContract } from "../../domain/user/repository";
import type { PendingRegistrationRepository } from "../../domain/pending-registration/repository";
import type { EmailService } from "../email/email.types";

export interface UserTokens {
	accessToken: string;
	refreshToken: string;
}

export interface TokenServiceContract {
	signAccessToken(userId: number): string;
	signRefreshToken(userId: number): string;
	verifyAccessToken(token: string): number;
	verifyRefreshToken(token: string): number;
	hash(token: string): string;
	signEmailVerificationToken(pendingId: number): string;
	verifyEmailVerificationToken(token: string): number;
}

export type TokenService = TokenServiceContract;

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
    register(input: RegisterInput): Promise<void>;
    login(input: LoginInput): Promise<AuthResult>;
    logout(refreshToken: string | undefined): Promise<void>;
    refresh(refreshToken: string): Promise<AuthResult>;
    verifyEmail(token: string): Promise<AuthResult>;
    resendVerificationEmail(email: string): Promise<void>;
    me(userId: number): Promise<PublicUser>;
}

export type AuthService = UserServiceContract;

export interface UserServiceDependencies {
	repository: UserRepositoryContract,
	refreshSessionRepository: RefreshSessionRepositoryContract,
	passwordHasher: PasswordHasherContract,
	tokenHasher: TokenServiceContract,
	pendingRepository: PendingRegistrationRepository,
	emailService: EmailService,
	appUrl: string
}

export interface PasswordHasherContract {
	hashPassword: (password: string) => Promise<string>;
	verifyPassword: (hash: string, password: string) => Promise<boolean>;
}