import mongoose, { Schema } from "mongoose";


export interface usersSettingsSchemaInterface {
    user: string;
    levelup: boolean;
    private: boolean;
    xp: boolean;
}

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
