import { Document, Schema, model } from 'mongoose';

interface RoleRate {
    role: string;
    rate: number;
}

export interface LevelingConfig {
    reward: string;
    xp: number;
    RemoveOnHigherReward: boolean;
    dm: boolean;
    announce: boolean;
}

export interface LevelingConfigInterface {
    enabled: boolean;
    settings: {
        channelsType: "enabled" | "disabled";
        rolesType: "enabled" | "disabled";
        roles: string[];
        channels: string[];
        autoReset: {
            enabled: boolean;
            time: string;
        }
    },
    rate: {
        global: number;
        roles: RoleRate[];
    },
    messages: {
        channel: string;
        message: string;
        dm: {
            enabled: boolean;
            message: string;
        }
    },
    levels: LevelingConfig[];
}

export interface LevelingInterface extends Document {
    guildId: string;
    text: LevelingConfigInterface;
    voice: LevelingConfigInterface;
}

const LevelingSchema = new Schema<LevelingInterface>(
    {
        guildId: { type: String, index: true, default: "", required: true },
        text: {
            enabled: { type: Boolean, default: false },
            settings: {
                channelsType: { type: String, enum: ["enabled", "disabled"], default: "enabled" },
                rolesType: { type: String, enum: ["enabled", "disabled"], default: "enabled" },
                roles: { type: [String], default: [] },
                channels: { type: [String], default: [] },
                autoReset: {
                    enabled: { type: Boolean, default: false },
                    time: { type: String, default: "3_d" }
                }
            },
            rate: {
                global: { type: Number, default: 100 },
                roles: [
                    {
                        role: { type: String, required: true },
                        rate: { type: Number, required: true }
                    }
                ]
            },
            messages: {
                channel: { type: String, default: "" },
                message: { type: String, default: "" },
                dm: {
                    enabled: { type: Boolean, default: false },
                    message: { type: String, default: "" }
                }
            },
            levels: [
                {
                    reward: { type: String, required: false },
                    xp: { type: Number, required: true },
                    RemoveOnHigherReward: { type: Boolean, default: false },
                    dm: { type: Boolean, default: false },
                    announce: { type: Boolean, default: false }
                }
            ]
        },
        voice: {
            enabled: { type: Boolean, default: false },
            settings: {
                channelsType: { type: String, enum: ["enabled", "disabled"], default: "enabled" },
                rolesType: { type: String, enum: ["enabled", "disabled"], default: "enabled" },
                roles: { type: [String], default: [] },
                channels: { type: [String], default: [] },
                autoReset: {
                    enabled: { type: Boolean, default: false },
                    time: { type: String, default: "3_d" }
                }
            },
            rate: {
                global: { type: Number, default: 100 },
                roles: [
                    {
                        role: { type: String, required: true },
                        rate: { type: Number, required: true }
                    }
                ]
            },
            messages: {
                channel: { type: String, default: "" },
                message: { type: String, default: "" },
                dm: {
                    enabled: { type: Boolean, default: false },
                    message: { type: String, default: "" }
                }
            },
            levels: [
                {
                    reward: { type: String, required: true },
                    xp: { type: Number, required: true },
                    RemoveOnHigherReward: { type: Boolean, default: false },
                    dm: { type: Boolean, default: false },
                    announce: { type: Boolean, default: false }
                }
            ]
        }
    },
    { timestamps: true }
);
const LevelingModel = model<LevelingInterface>('leveling-configs', LevelingSchema);

export default LevelingModel;
