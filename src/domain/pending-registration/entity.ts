export interface PendingRegistration {
    id: number;
    email: string;
    createdAt: Date;
    updatedAt: Date;
    firstName: string;
    lastName: string;
    phone?: string | null;
}

export interface NewPendingRegistration {
    passwordHash: string;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string | null;
    lastSentAt?: Date;
}