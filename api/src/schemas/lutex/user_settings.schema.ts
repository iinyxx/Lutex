import usersSettingsSchemaInterface from "@interfaces/database/lutex/user_settings.interface";
import mongoose, { Schema } from "mongoose";

const UsersSettingsSchemaModel: Schema = new mongoose.Schema(
    {
        user: { type: String, index: true, default: "" },
        levelup: { type: Boolean, default: true },
        private: { type: Boolean, default: false },
        xp: { type: Boolean, default: true },
    },
    { timestamps: true }
);

const UsersSettingsSchema = mongoose.model<usersSettingsSchemaInterface>('users_settings', UsersSettingsSchemaModel);
export default UsersSettingsSchema;
