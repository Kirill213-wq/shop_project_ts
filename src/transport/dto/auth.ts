import { z } from "zod";

export const AuthRequesSchema = z.object({
    email: z.string().trim().toLowerCase().email("Некорректний Email"),
    password: z.string().min(8).max(128),
    firstName: z.string().trim().min(1).max(100).optional(),
    lastName: z.string().trim().min(1).max(100).optional(),
    phoneNumber: z.string().trim().min(10).max(15).optional(),
})

export const resentVerificationBody = z.object({
    email: z.string().trim().toLowerCase().email("Некорректний Email"),
});

export type RegisterBody = z.infer<typeof AuthRequesSchema>;
export type resentVerificationBody = z.infer<typeof resentVerificationBody>;
export type verifyEmailBody = z.infer<typeof AuthRequesSchema>;
export type LoginBody = z.infer<typeof AuthRequesSchema>;