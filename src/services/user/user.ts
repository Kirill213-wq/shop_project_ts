import { AUTH_ERRORS, TOKENEXPIRATION } from "../../shared/constants/auth";
import { BadRequestError, ConflictError, UnauthorizedError } from "../../shared/errors";
import { buildVerifyEmailessage } from "../email/templates/verify-email.js";

import type {
    UserServiceContract,
    UserServiceDependencies
} from "./user.types";

export function createUserService(
    dependencies: UserServiceDependencies
): UserServiceContract {
    const {
        repository,
        refreshSessionRepository,
        passwordHasher,
        tokenHasher,
        pendingRepository,
        emailService,
        appUrl
    } = dependencies;

    async function sendVerificationEmail(pendingId: number, email: string) {
        const token = tokenHasher.signEmailVerificationToken(pendingId);

        await emailService.sendEmail(
            buildVerifyEmailessage({
                to: email,
                verifyUrl: `${appUrl}/verify-email?token=${encodeURIComponent(token)}`,
                expiresInMinute: TOKENEXPIRATION.EMAIL_MINUTES,
            })
        );
    }

    async function createSession(userId: number) {
        const accessToken = tokenHasher.signAccessToken(userId);
        const refreshToken = tokenHasher.signRefreshToken(userId);

        await refreshSessionRepository.create({
            userId,
            tokenHash: tokenHasher.hash(refreshToken),
            expiresAt: new Date(Date.now() + TOKENEXPIRATION.REFRESH_DAYS * 24 * 60 * 60 * 1000)
        });

        return { accessToken, refreshToken };
    }

    return {
        async register(data) {
            const { email, password } = data;

            if (await repository.findByEmail(email)) {
                throw new ConflictError("Email is already used", AUTH_ERRORS.EMAIL_TAKEN);
            }

            const pending = await pendingRepository.save({
                email,
                passwordHash: await passwordHasher.hashPassword(password),
                expiresAt: new Date(Date.now() + TOKENEXPIRATION.EMAIL_MINUTES * 60 * 1000),
                lastSentAt: new Date()
            });

            await sendVerificationEmail(pending.id, pending.email);
        },

        async resendVerificationEmail(email) {
            const pending = await pendingRepository.findByEmail(email);
            if (!pending) return;

            await pendingRepository.updateLastSentAt(pending.id, new Date());
            await sendVerificationEmail(pending.id, pending.email);
        },

        async verifyEmail(token) {
            let pendingId: number;
            try {
                pendingId = tokenHasher.verifyEmailVerificationToken(token);
            } catch (error) {
                if (error instanceof Error && error.message === "EMAIL_VERIFICATION_TOKEN_EXPIRED") {
                    throw new BadRequestError("Verification link has expired", AUTH_ERRORS.TOKEN_EXPIRED);
                }
                throw new BadRequestError("Verification link is invalid", AUTH_ERRORS.TOKEN_INVALID);
            }

            const pending = await pendingRepository.findById(pendingId);
            if (!pending) {
                throw new BadRequestError("Verification link is invalid", AUTH_ERRORS.TOKEN_INVALID);
            }

            if (await repository.findByEmail(pending.email)) {
                await pendingRepository.deleteById(pending.id);
                throw new ConflictError("Email is already used", AUTH_ERRORS.EMAIL_TAKEN);
            }

            const user = await repository.create({
                email: pending.email,
                passwordHash: pending.passwordHash
            });
            await pendingRepository.deleteById(pending.id);

            const { passwordHash: _passwordHash, ...publicUser } = user;
            return {
                user: publicUser,
                token: await createSession(user.id)
            };
        },

        async login(data) {
            const { email, password } = data;

            const user = await repository.findByEmail(email);

            const isPasswordValid = user
                ? await passwordHasher.verifyPassword(user.passwordHash, password)
                : false;

            if (!user || !isPasswordValid) {
                throw new UnauthorizedError("Incorrect password!");
            }

            const { passwordHash: _passwordHash, ...publicUser } = user;
            return {
                user: publicUser,
                token: await createSession(user.id)
            };
        },

		async logout(refreshToken) {
			if (!refreshToken) return;
			await refreshSessionRepository.deleteByTokenHash(
                tokenHasher.hash(refreshToken),
			);
		},

		async refresh(refreshToken) {
			let userId: number;
			try {
				userId = tokenHasher.verifyRefreshToken(refreshToken);
			} catch {
				throw new UnauthorizedError("Unauthorized");
			}

            const session = await refreshSessionRepository.findByTokenHash(
                tokenHasher.hash(refreshToken)
            );

			if (!session) {
				throw new UnauthorizedError("Unauthorized");
			}

			if (userId !== session.userId || session.expiresAt <= new Date()) {
				throw new UnauthorizedError("Unauthorized");
			}

			const user = await repository.findById(userId);
			if (!user) {
				throw new UnauthorizedError("Unauthorized");
			}

			const { passwordHash: _passwordHash, ...publicUser } = user;
			return {
				user: publicUser,
				token: {
					accessToken: tokenHasher.signAccessToken(user.id),
					refreshToken,
				},
			};
		},

		async me(id: number) {
			const user = await repository.findById(id);

			if (!user) {
				throw new UnauthorizedError("Unauthorized");
			}
			const { passwordHash: _passwordHash, ...publicUser } = user;
			return publicUser;
		},
    };
}