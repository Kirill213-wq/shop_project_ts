import { Router, type RequestHandler } from "express";
import { AuthRequesSchema, resentVerificationBody, verifyEmailSchema } from "../dto/auth";
import type { RequestAuthHandler } from "../handlers/auth/auth.types";
import { validate } from "../middlewares/validate";

export interface AuthRouterDeps {
    authHandlers: RequestAuthHandler;
    requireAuth: RequestHandler;
}

export function createAuthRouter({
    authHandlers,
    requireAuth,
}: AuthRouterDeps) {
    const router = Router();

    // router -> validate -> handler
    router.post("/register", validate({ body: AuthRequesSchema }), authHandlers.register);
    router.post("/verify-email", validate({ body: verifyEmailSchema }), authHandlers.verifyEmail);
    router.post("/resend-verification", validate({ body: resentVerificationBody }), authHandlers.resendVerification);
    router.post("/login", validate({ body: AuthRequesSchema }), authHandlers.login);
    router.post("/refresh", authHandlers.refresh);
    router.post("/logout", authHandlers.logout);
    router.get("/me", requireAuth, authHandlers.me);

    return router;
}