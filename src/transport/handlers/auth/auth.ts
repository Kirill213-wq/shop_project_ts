import type { AuthService } from "../../../services/user/user.types";
import type { Request, Response } from "express";
import type { RegisterBody, resentVerificationBody, verifyEmailBody, LoginBody } from "../../dto/auth";
import { clearUserTokens, readRefreshToken, setUserTokens } from "../../cookies/user";
import { ca } from "zod/v4/locales";
import { UnauthorizedError } from "../../../shared/errors";
 
export function createAuthHandlers(authService: AuthService) {
    return {
        async register(req: Request, res: Response) {
            await authService.register(req.body as RegisterBody);
            res.status(201).json({ message: "Verification email sent, please check you inbox"} )
        },
    
        async resendVrefication(req: Request, res: Response){
            const { email } = req.body as resentVerificationBody
            await authService.resendVerificationEmail(email)
            res.json({message: "Verefication email was send"})
        },

        async verifyEmail(req: Request, res: Response) {
            const { token } = req.body as verifyEmailBody;
            await authService.verifyEmail(token);
            res.json({ message: "Email verified successfully" });
        },

        async login(req: Request, res: Response){
            const {user, token} = await authService.login(req.body as LoginBody)
            res.json({ user })
        },

        async refresh(req: Request, res: Response){
            const refreshToken = readRefreshToken(req)
            if(!refreshToken){
                throw new UnauthorizedError(
                    "Refresh token is missed!",
                    AUTH.ERRORS.REFRESH.TOKEN.INVALID
                )
            }
            try{
                const {user, token} = await authService.refresh(refreshToken)
                setUserTokens(res, token)
                res.status(204).end()
            }catch(error){
                clearUserTokens(res)
                throw error
            }
        
        
        },
        
        async logout(req: Request, res: Response) {
            try {
                await authService.logout(readRefreshToken(req));
            } finally {
            clearUserTokens(res);
        }
        res.json({ message: "Logged out successfully" });
        },

        async me(_req: Request, res: Response) {
            const user = await authService.me(res.locals.userId);
            res.json({ user });
        },
    };
}
