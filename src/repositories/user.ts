import type { UserRepository } from "../domain/user/repository";
import  type { NewUser, User } from "../domain/user/entity";
import type { Database } from "../prisma/db.ts";

function mapUser(row: {
    id: number;
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    role: string;
    phone: string | null;
    createdAt: Date;
    updatedAt: Date;
}): User {
    return {
        id: row.id,
        email: row.email,
        passwordHash: row.passwordHash,
        firstName: row.firstName,
        lastName: row.lastName,
        role: row.role as User["role"],
        ...(row.phone ? { phone: row.phone } : {}),
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
    };
}

export function createUserRepositoryContract(db: Database): UserRepository{
    const users = db.orm.public.User;
    return{
       
        //     try{
        //         return users.create(data)        
        //     } catch(error){
        //         if(error instanceof Error && "sqlState" in error.sqlState === "23505"){
        //             throw new Error("email is already used")
        //         }
        //         throw error
        //     }
        // },  
    //     async findById(id){
    //         return db.orm.public.User.where({id}).first
    //     }
    // }

        async findById(id: number): Promise<User | null> {
            const row = await users.where({ id }).first();
            return row ? mapUser(row) : null;
        },

        async findByEmail(email: string): Promise<User | null> {
            const row = await users.where({ email }).first();
            return row ? mapUser(row) : null;
        },

        async create(user: NewUser): Promise<User> {
            try {
                const created = await users.create({
                    id: 0,
                    email: user.email,
                    passwordHash: user.passwordHash,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    phone: user.phone ?? null,
                    role: user.role ?? "USER",
                    updatedAt: new Date(),
                });
                return mapUser(created);
            } catch (error) {
                if (error instanceof Error && "sqlState" in error && error.sqlState === "23505") {
                    throw new Error("email is already used");
                }
                throw error;
            }
        },

            
}}
