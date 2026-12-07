import { UsersSchemaInterface } from "@interfaces/database/lutex/user";
import mongoose, { Schema } from "mongoose";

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
