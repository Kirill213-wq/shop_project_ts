export interface PendingRegistration {
    id: number;
    email: string;
    passwordHash: string;
    expiresAt: Date;
    lastSentAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface NewPendingRegistration {
    passwordHash: string;
    email: string;
    expiresAt: Date;
    lastSentAt?: Date;
}