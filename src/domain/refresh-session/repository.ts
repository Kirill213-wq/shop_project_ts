import type {NewRefreshSession, RefreshSession} from "./entity";

export interface RefreshSessionRepository {
    create(data: NewRefreshSession): Promise<RefreshSession>;
    findByTokenHash(tokenHash: String): Promise<RefreshSession | null>;
    deleteByTokenHash(tokenHash: String): Promise<void>;
}