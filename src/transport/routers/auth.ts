import { Router, type RequestHandler } from "express";
import type { AuthService } from "../../services/user/user.types";

export interface AuthRouterDeps {
    authService: AuthService;
    requireAuth: RequestHandler;
}

export function createAuthRouter({
    authService,
    requireAuth,
}: AuthRouterDeps) {
    const router = Router();
    
    router.post("/register", async (req, res, next) => {
        try {
            const result = await authService.register(req.body);
            res.status(201).json(result);
        } catch (error) {
            next(error)
        }
    });

    router.post("/verify-email", async (req, res, next) => {
        try {
            const token = String(req.body?.token ?? req.query?.token ?? "");
            await authService.verifyEmail(token);
            res.status(200).json({ ok: true })
        } catch (error) {
            next(error)
        }
    });

    router.post("/resend-verification", async (req, res, next) => {
        try {
            const email = String(req.body?.email ?? "");
            await authService.resendVerificationEmail(email);
            res.status(200).json({ ok: true });
        } catch (error) {
            next(error)
        }
    });

    router.post("/login", async (req, res, next) => {
        try {
            const result = await authService.login(req.body);
            res.status(200).json(result);
        } catch(error) {
            next(error);
        }
    });

    router.post("/refresh", async (req, res, next) => {
        try {
            const refreshToken = String(req.cookies?.refreshToken ?? req.body?.refreshToken ?? "");
            const result = await authService.refresh(refreshToken);
            res.cookie("refreshToken", result, {httpOnly: true, maxAge: 30 * 60 * 1000}, ).status(200);

            return res.status(200).json(result)
        } catch (error) {
            next(error);
        }
    });

    router.post("/logout", async (req, res, next) => {
        try {
            const userId = Number(res.locals["userId"]);
            await authService.logout(userId);
            res.status(204).send()
        } catch(error) {
            next(error);
        }
    });

    router.get("/me", async (req, res, next) => {
        try {
            const userId = Number(res.locals["userId"]);
            const user = await authService.me(userId);
            res.status(200).json(user);
        } catch(error) {
            next(error)
        }
    });

    return router;
}