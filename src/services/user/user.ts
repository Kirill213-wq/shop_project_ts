import type { RefreshSessionRepositoryContract } from "../../domain/refresh-session/repository";
import type { UserRepositoryContract } from "../../domain/user/repository";
import { UnauthorizedError } from "../../shared/errors";

import type {
    PasswordHasherContract,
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
        tokenHasher
    } = dependencies;

    return {
        async register(data) {
            const { email, password } = data;

            const hashPassword = await passwordHasher.hashPassword(password);

			const user = (await repository.createUser({
                email: email.trim(),
                passwordHash: hashPassword
			})) as { id: number; email: string };

            const accessToken = tokenHasher.signAccessToken(user.id);

            return {
                 user: { id: user.id, email: user.email },
                 token: accessToken
            }
        },

        async login(data) {
            const { email, password } = data;

            const user = (await repository.getUserByEmail(email)) as
                | { id: number; email: string; passwordHash: string }
                | null;

            const isPasswordValid = user
                ? await passwordHasher.verifyPassword(user.passwordHash, password)
                : false;

            if (!user || !isPasswordValid) {
                throw new UnauthorizedError("Incorrect password!");
            }

            const refreshToken = tokenHasher.signRefreshToken(user.id);
            const accessToken = tokenHasher.signAccessToken(user.id);

            await refreshSessionRepository.create({
                userId: user.id,
                tokenHash: tokenHasher.hashRefreshToken(String(refreshToken)),
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            });
            return {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role,
                    phone: user.phone,
                    createdAt: user.createdAt,
                    updatedAt: user.updatedAt,
                },
                token: accessToken,
                accessToken,
                refreshToken,
        }},
		async logout(refreshToken) {
			console.log(refreshToken);
			if (!refreshToken) return;
			await refreshSessionRepository.delete(
                tokenHasher.hashRefreshToken(String(refreshToken)),
			);
		},

		async refresh(refreshToken) {
			const userId = tokenHasher.verifyRefreshToken(refreshToken);
            const oldHash = tokenHasher.hashRefreshToken(String(refreshToken));

            const session = (await refreshSessionRepository.getByHash(oldHash)) as {
                userId: typeof userId;
                expiresAt: Date;
            } | null;

			if (!session) {
				throw new UnauthorizedError("Unauthorized");
			}

			if (userId !== session.userId || session.expiresAt <= new Date()) {
				throw new UnauthorizedError("Unauthorized");
			}

			const user = await repository.getUserById(userId);
			if (!user) {
				throw new UnauthorizedError("Unauthorized");
			}

			const newRefreshToken = tokenHasher.signRefreshToken(user.id);
			const isChanged = await refreshSessionRepository.update(
				oldHash,
				tokenHasher.hashRefreshToken(newRefreshToken),
				new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
			);
			if (!isChanged) {
				throw new UnauthorizedError("Unauthorized");
			}
			return {
				accessToken: tokenHasher.signAccessToken(user.id),
				refreshToken: newRefreshToken,
			};
		},

		async me(id: number) {
			const user = await repository.getUserById(id);

			if (!user) {
				throw new UnauthorizedError("Unauthorized");
			}
			return {
				id: user.id,
				email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                phone: user.phone,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
                
			};
		},
    };
}