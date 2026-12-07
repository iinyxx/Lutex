import type { Document } from 'mongoose';

export interface UsersSchemaInterface extends Document {
    user: string;
    level: number;
    xp: number;
    description: string;
    rank: number;
    createdAt?: Date;
    updatedAt?: Date;
}
