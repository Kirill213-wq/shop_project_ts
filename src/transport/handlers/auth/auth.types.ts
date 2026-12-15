import type { RequestHandler } from "express";

export interface RequestAuthHandler {
    register: RequestHandler,
    login: RequestHandler,
    logout: RequestHandler,
    verifyEmail: RequestHandler,
    refresh: RequestHandler,
    resendVerefication: RequestHandler,
    me: RequestHandler
}