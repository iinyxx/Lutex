import mongoose, { Document, Schema } from "mongoose";

export interface UsersSchemaInterface extends Document {
    user: string;
    level: number;
    xp: number;
    description: string;
    rank: number;
    createdAt?: Date;
    updatedAt?: Date;
}

const UsersSchemaModel: Schema = new mongoose.Schema(
    {
        user: { type: String, index: true, default: "" },
        level: { type: Number, default: 0 },
        xp: { type: Number, default: 0 },
        description: { type: String, default: "" },
        rank: { type: Number, default: 0 },
    },
    { timestamps: true }
);

const UsersSchema = mongoose.model<UsersSchemaInterface>('users', UsersSchemaModel);
export default UsersSchema;
