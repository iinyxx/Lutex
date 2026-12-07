import mongoose, { Document, Schema, Model } from 'mongoose';

interface Responds {
    type: 0 | 1; // 0 for normal, 1 for embed
    content: string;
    embed: string;
}

export interface AutoResponderInterface extends Document {
    guildId: string;
    enabled: boolean;
    trigger: string;
    responds: Responds[];
    rolesState: "enabled" | "disabled";
    channelsState: "enabled" | "disabled";
    roles: string[];
    channels: string[];
    triggerType: 1 | 2; // 1 for contains, 2 for includes
    respondType: 1 | 2 | 3 | 4; // reply with mention - reply without mention - channel message - dm message
    deleteAfterTime: number;
    deleteAfter: boolean;
    deleteCmd: boolean;
    deleteCmdTime: number;
    id: string;
}

const serverAutoResponderSchema = new Schema<AutoResponderInterface>(
    {
        guildId: { type: String, index: true, required: true },
        enabled: { type: Boolean, default: true },
        trigger: { type: String, required: true },
        responds: [
            {
                type: {
                    type: Number,
                    enum: [0, 1],
                    required: true
                },
                content: { type: String },
                embed: { type: String },
            }
        ],
        rolesState: { type: String, enum: ["enabled", "disabled"], default: "enabled" },
        channelsState: { type: String, enum: ["enabled", "disabled"], default: "enabled" },
        roles: { type: [String], default: [] },
        channels: { type: [String], default: [] },
        triggerType: { type: Number, enum: [1, 2] },
        respondType: { type: Number, enum: [1, 2, 3, 4] },
        deleteAfterTime: { type: Number, default: 0 },
        deleteAfter: { type: Boolean, default: false },
        deleteCmd: { type: Boolean, default: false },
        deleteCmdTime: { type: Number, default: 0 },
        id: {
            type: String,
            required: true,
            default: () => Array(10).fill(null).map(() => {
                const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
                return chars.charAt(Math.floor(Math.random() * chars.length));
            }).join('')
        },
    },
    { timestamps: true }
);

const AutoResponderSchema: Model<AutoResponderInterface> = mongoose.model<AutoResponderInterface>('auto-responder', serverAutoResponderSchema);

export default AutoResponderSchema;
