import crypto from "node:crypto";
import argon2 from "argon2";
import { createConfig } from "../config";

const secret = createConfig().passwordPepper;

export function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, { type: argon2.argon2id, secret });
}

export async function verifyPassword(storedHash: string, password: string): Promise<boolean> {
    try {
        return await argon2.verify(storedHash, password, { secret });
    } catch {
        return false;
    }
}

export function hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
}

export function generateToken(digits = 6): string {
    const max = 10 ** digits;
    const num = crypto.randomInt(0, max);
    return num.toString().padStart(digits, "0");
}