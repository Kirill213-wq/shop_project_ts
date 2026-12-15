import { createHash, hash, randomUUID, type JsonWebKeyInput, type PrivateKeyInput, type RawPrivateKeyInput } from "node:crypto";

import jwt, { type Secret } from "jsonwebtoken";

import type { TokenService } from "../services/user/user.types";
import type { string } from "zod";

interface TokenServiceOptions {
	emailSecret: string | ArrayBuffer | SharedArrayBuffer | Buffer<ArrayBufferLike> | Object | { key: string | Buffer<ArrayBufferLike>; passphrase: string; } | PrivateKeyInput | RawPrivateKeyInput | JsonWebKeyInput | Uint8Array<ArrayBufferLike> | Uint8ClampedArray<ArrayBufferLike> | Uint16Array<ArrayBufferLike> | Uint32Array<ArrayBufferLike> | Int8Array<ArrayBufferLike> | Int16Array<ArrayBufferLike> | Int32Array<ArrayBufferLike> | BigUint64Array<ArrayBufferLike> | BigInt64Array<ArrayBufferLike> | Float16Array<ArrayBufferLike> | Float32Array<ArrayBufferLike> | Float64Array<ArrayBufferLike> | DataView<ArrayBufferLike>;
	accessSecret: string;
	refreshSecret: string;
}

export function createTokenService(options: TokenServiceOptions): TokenService {
	return {
		signAccessToken(userId: number): string {
			return jwt.sign({}, options.accessSecret, {
				algorithm: "HS256",
				subject: String(userId),
				expiresIn: "15m",
			});
		},
		signRefreshToken(userId: number): string {
			return jwt.sign({ type: "refresh" }, options.refreshSecret, {
				algorithm: "HS256",
				subject: String(userId),
				jwtid: randomUUID(),
				expiresIn: "7d",
			});
		},
		verifyAccessToken(token: string): number {
			try {
				console.log(token);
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
			return jwt.sign({type: "email-verify"}, options.emailSecret as Secret, {
			algorithm: "HS256",
			subject: String(pendingId),
			expiresIn: "30m"
			});
		},

		verifyEmailVerifivationToken(token: number): number{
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
