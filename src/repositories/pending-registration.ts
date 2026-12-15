import { string } from "zod";
import type { PendingRegistrationRepository } from "../domain/pending-registration/repository.js";
import type { Database } from "../prisma/db.js";
import type { NewPendingRegistration, PendingRegistration } from "../domain/pending-registration/entity.js"

function mapPendingRegistration(row: {
    id: number;
    email: string;
    name: string | null;
    phone: string | null;
    createdAt: Date;
    updatedAt: Date;
}): PendingRegistration {
    const [firstName = "", ...rest] = (row.name ?? "").trim().split(/\s+/);

    return {
        id: row.id,
        email: row.email,
        firstName,
        lastName: rest.join(" "),
        phone: row.phone,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
    };
}

function toPendingDbFields(data: NewPendingRegistration) {
    const fullName = `${data.firstName} ${data.lastName}`.trim();

    return {
        email: data.email,
        passwordHash: data.passwordHash,
        name: fullName || null,
        phone: data.phone ?? null,
        ...(data.lastSentAt ? { lastSentAt: data.lastSentAt } : {}),
    };
}

export function createPendingRegistrationRepository(db: Database): PendingRegistrationRepository {
    const pending = db.orm.public.PendingRegistration;

    return {
        async findById(id: number): Promise<PendingRegistration | null> {
            const row = await pending.where({ id }).first();
            return row ? mapPendingRegistration(row) : null;
        },

        async findByEmail(email: string): Promise<PendingRegistration | null> {
            const row = await pending.where({ email }).first();
            return row ? mapPendingRegistration(row) : null;
        },

        async save(data: NewPendingRegistration): Promise<PendingRegistration> {
            const existing = await pending.where({ email: data.email }).first();
            const payload = toPendingDbFields(data);
            if (!existing) {
                const created = await pending.create({
                    id: 0,
                    email: payload.email,
                    passwordHash: payload.passwordHash,
                    name: payload.name,
                    phone: payload.phone,
                    ...(payload.lastSentAt !== undefined ? { lastSentAt: payload.lastSentAt } : {}),
                    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
                    updatedAt: new Date(),
                })    
                return mapPendingRegistration(created);
            }

            const updated = await pending
                .where({ id: existing.id })
                .update({
                    ...payload,
                    updatedAt: new Date(),
                });

            return mapPendingRegistration(updated ?? existing);

                    },

        async updateLastSentAt(id: number, lastSentAt: Date): Promise<void> {
            await pending.where({ id }).update({ lastSentAt });
        },

        async deleteById(id: number): Promise<void> {
            await pending.where({ id }).delete();
        }
    }
}     
