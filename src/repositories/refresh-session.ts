import type { Database } from "../prisma/db.js";
import type { NewRefreshSession, RefreshSession } from "../domain/refresh-session/entity.js";

export function createRefreshSessionRepository(db: Database) {
    return {
        async create(data: NewRefreshSession): Promise<RefreshSession> {
            return db.orm.public.RefreshSession.create( data );
        },
    
        async findByTokenHash(tokenHash: string): Promise<RefreshSession | null> {
            return db.orm.public.RefreshSession.where({ tokenHash }).first();
        },

        async deleteByTokenHash(tokenHash: string): Promise<void> {
            await db.orm.public.RefreshSession.where({ tokenHash }).delete();
        }
    }
    // async deleteById(id: number): Promise<void> {
    //     await db.refreshSession.delete({ where: { id } });
    // }
}

export type RefreshSessionRepository = ReturnType<typeof createRefreshSessionRepository>;