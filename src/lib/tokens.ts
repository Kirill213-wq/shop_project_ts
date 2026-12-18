import { createHash, randomUUID } from "node:crypto";

import jwt from "jsonwebtoken";

import type { TokenService } from "../services/user/user.types";
import { TOKENEXPIRATION } from "../shared/constants/auth";

interface TokenServiceOptions {
	emailSecret: string;
	accessSecret: string;
	refreshSecret: string;
}

export function createTokenService(options: TokenServiceOptions): TokenService {
	return {
		signAccessToken(userId: number): string {
			return jwt.sign({}, options.accessSecret, {
				algorithm: "HS256",
				subject: String(userId),
				expiresIn: TOKENEXPIRATION.ACCESSTOKEN,
			});
		},
		signRefreshToken(userId: number): string {
			return jwt.sign({ type: "refresh" }, options.refreshSecret, {
				algorithm: "HS256",
				subject: String(userId),
				jwtid: randomUUID(),
				expiresIn: TOKENEXPIRATION.REFRESHTOKEN,
			});
		},
		verifyAccessToken(token: string): number {
			try {
				const payload = jwt.verify(token, options.accessSecret, {
					algorithms: ["HS256"],
				});
				if (typeof payload === "string" || typeof payload.sub !== "string") {
					throw new Error();
				}
				const userId = Number(payload.sub);
				return userId;
			} catch {
				throw new Error("INVALID_ACCESS_TOKEN");
			}
		},
		verifyRefreshToken(token: string): number {
			try {
				const payload = jwt.verify(token, options.refreshSecret, {
					algorithms: ["HS256"],
				});
				if (
					typeof payload === "string" ||
					typeof payload.sub !== "string" ||
					payload.type !== "refresh"
				) {
					throw new Error();
				}
				const userId = Number(payload.sub);
				return userId;
			} catch {
				throw new Error("INVALID_REFRESH_TOKEN");
			}
		},

		signEmailVerificationToken(pendingId: number): string{
			return jwt.sign({type: "email-verify"}, options.emailSecret, {
			algorithm: "HS256",
			subject: String(pendingId),
			expiresIn: TOKENEXPIRATION.EMAIL
			});
		},

		verifyEmailVerificationToken(token: string): number{
			try{
				const payload = jwt.verify(token, options.emailSecret, {algorithms: ["HS256"]})
			
			if(typeof payload === "string" ||  typeof payload.sub !== "string" || payload.type !== "email-verify"){
				throw new Error();
			}
			return Number(payload.sub);
		}catch(error){
			if(error instanceof jwt.TokenExpiredError){
				throw new Error("EMAIL_VERIFICATION_TOKEN_EXPIRED");
			}
			throw new Error("INVALID_EMAIL_VERIFICATION_TOKEN");
		}
		},

		hash(token: string): string {
			return createHash("sha256").update(token).digest("hex");
		},
	};
}