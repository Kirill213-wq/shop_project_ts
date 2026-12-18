import { z } from "zod";

export const AuthRequesSchema = z.object({
    email: z.string().trim().toLowerCase().email("Некорректний Email"),
    password: z.string().min(8).max(128),
})

export const verifyEmailSchema = z.object({
    token: z.string().min(1),
});

export const resentVerificationBody = z.object({
    email: z.string().trim().toLowerCase().email("Некорректний Email"),
});

export type RegisterBody = z.infer<typeof AuthRequesSchema>;
export type resentVerificationBody = z.infer<typeof resentVerificationBody>;
export type verifyEmailBody = z.infer<typeof verifyEmailSchema>;
export type LoginBody = z.infer<typeof AuthRequesSchema>;