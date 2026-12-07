import { Document, Schema, model } from 'mongoose';

export interface IAuditLogsInformation extends Document {
    guildId: string;
    type: string;
    color: string;
    enabled: boolean;
    executor: boolean;
    channel: string | null;
    channels?: string[];
    roles?: string[];
    channelsState?: "enabled" | "disabled"
    rolesState?: "enabled" | "disabled"
}

const AuditLogsModel = new Schema<IAuditLogsInformation>(
    {
        guildId: { type: String, index: true, default: "", required: true },
        type: { type: String, default: "" },
        color: { type: String, default: "" },
        enabled: { type: Boolean, default: false },
        executor: { type: Boolean, default: false },
        channel: { type: String, default: "" },
        channelsState: { type: String, enum: ["enabled", "disabled"] },
        channels: { type: [String] },
        roles: { type: [String] },
        rolesState: { type: String, enum: ["enabled", "disabled"] },
    },
    { timestamps: true }
);

const AuditLogsSchema = model<IAuditLogsInformation>('audit-logs', AuditLogsModel);

export default AuditLogsSchema;
