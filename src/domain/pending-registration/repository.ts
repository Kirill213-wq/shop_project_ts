import type { NewPendingRegistration, PendingRegistration } from "./entity";


export interface PendingRegistrationRepository {
    findById(id: number): Promise<PendingRegistration | null>;
    findByEmail(email: string): Promise<PendingRegistration | null>;
    save(data: NewPendingRegistration): Promise<PendingRegistration>;
    updateLastSentAt(id: number, lastSentAt: Date): Promise<void>;
    deleteById(id: number): Promise<void>;
}