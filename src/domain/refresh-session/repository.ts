import type {NewRefreshSession, RefreshSession} from "./entity";

export interface RefreshSessionRepositoryContract {
    create(data: NewRefreshSession): Promise<RefreshSession>;
    findByTokenHash(tokenHash: string): Promise<RefreshSession | null>;
    deleteByTokenHash(tokenHash: string): Promise<void>;
}