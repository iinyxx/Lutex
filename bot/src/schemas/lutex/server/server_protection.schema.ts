import { Document, Schema, model } from 'mongoose';

export type ProtectionPunishment = "kick" | "ban" | "roles" | "admin_roles"

export interface ProtectionInterface extends Document {
    guildId: string;
    type: string;
    enabled: boolean;
    limiting: boolean;
    limitTime: string;
    limit: number;
    recover?: boolean;
    whitelist: string[];
    channel: string;
    punishment: ProtectionPunishment[];
}

const ProtectionSchema = new Schema<ProtectionInterface>(
    {
        guildId: { type: String, index: true, required: true },
        type: { type: String, required: true },
        enabled: { type: Boolean, required: true },
        limiting: { type: Boolean, required: true },
        limitTime: { type: String, required: true, default: "10_s" },
        limit: { type: Number, required: true },
        recover: { type: Boolean, default: false },
        whitelist: { type: [String], required: true },
        channel: { type: String, required: true },
        punishment: {
            type: [String],
            enum: ["kick", "ban", "roles", "admin_roles"],
            required: true
        }
    },
    { timestamps: true }
);

const ProtectionModel = model<ProtectionInterface>('protection', ProtectionSchema);

export default ProtectionModel;
