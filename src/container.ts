import type { RequestHandler, Router } from "express";
import type { Config } from "./config";
import { hashPassword, verifyPassword } from "./lib/password.js";
import { createTokenService } from "./lib/tokens.js";
import { createDb, type Database } from "./prisma/db";
import type { TokenService } from "./services/user/user.types";
import { createRefreshSessionRepository } from "./repositories/refresh-session.js";
import { createPendingRegistrationRepository } from "./repositories/pending-registration.js";
import { createUserRepositoryContract } from "./repositories/user.js";
import { createUserService } from "./services/user/user.js";
import { createEmailService } from "./services/email/email.js";
import { createAuthHandlers } from "./transport/handlers/auth/auth.js";
import { createRequireAuth } from "./transport/middlewares/require-auth.js";
import { createAuthRouter } from "./transport/routers/auth.js";

export interface AppContainer {
	db: Database;
	tokens: TokenService;
	requireAuth: RequestHandler;
	routers: { authRouter: Router };
}

export function createContainer(config: Config): AppContainer {
	const db = createDb(config.databaseUrl);
	const users = createUserRepositoryContract(db);
	const sessions = createRefreshSessionRepository(db);
	const pending = createPendingRegistrationRepository(db);

	const passwords = { hashPassword, verifyPassword };
	const tokens = createTokenService({
        accessSecret: config.JWTAccessSecret,
        refreshSecret: config.JWTRefreshSecret,
        emailSecret: config.JWTEmailSecret
    });

	const emailService = createEmailService({
		from: config.mailFrom,
		host: config.SMTPHost,
		port: config.SMTPPort,
		user: config.SMTPUser,
		pass: config.SMTPPass,
	});
	const authService = createUserService({
		repository: users,
		refreshSessionRepository: sessions,
		passwordHasher: passwords,
		tokenHasher: tokens,
		pendingRepository: pending,
		emailService,
		appUrl: config.appUrl,
	});

	const requireAuth = createRequireAuth(tokens.verifyAccessToken);

	const authRouter = createAuthRouter({ authHandlers: createAuthHandlers(authService), requireAuth });

	return { db, tokens, requireAuth, routers: { authRouter: authRouter }};
}