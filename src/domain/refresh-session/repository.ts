import type {NewRefreshSession, RefreshSession} from "./entity";

export interface RefreshSessionRepositoryContract {
    delete(arg0: any): unknown;
    getByHash(oldHash: any): unknown;
    update(oldHash: any, arg1: any, arg2: Date): unknown;
    create(data: NewRefreshSession): Promise<RefreshSession>;
    findByTokenHash(tokenHash: String): Promise<RefreshSession | null>;
    deleteByTokenHash(tokenHash: String): Promise<void>;
}