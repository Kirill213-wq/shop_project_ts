export interface RefreshSession {
    id: number;
    userId: number;
    tokenHash: string;
    createdAt: Date;
    expiresAt: Date;
}

export interface NewRefreshSession {
    userId: number;
    tokenHash: string;
    expiresAt: Date;
}