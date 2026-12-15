import type { PublicUser } from "../../domain/user/entity";

export interface UserTokens {
	accessToken: string;
	refreshToken: string;
}

export interface TokenService {
	signAccessToken(userId: number): string;
	signRefreshToken(userId: number): string;
	verifyAccessToken(token: string): number;
	verifyRefreshToken(token: string): number;
	hash(token: string): string;
    sighResetPasswordToken(userId: number): string;
    verifyResetPasswordToken(token: string): number;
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


export interface AuthService {
    register(input: RegisterInput): Promise<AuthResult>;
    login(input: LoginInput): Promise<AuthResult>;
    logout(userId: number): Promise<void>;
    refresh(refreshToken: string): Promise<AuthResult>;
    verifyEmail(token: string): Promise<void>;
    resendVerificationEmail(email: string): Promise<void>;
    me(userId: number): Promise<PublicUser>;
}