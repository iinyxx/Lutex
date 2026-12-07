import { Schema, model } from 'mongoose';

export interface IMutedUsersInformation {
    guildId: string;
    user: string;
    time: number;
    date: number;
    reason: string;
    by: string;
    createdAt: Date;
    type: "text" | "voice";
}

const MutedUsersSchema = new Schema<IMutedUsersInformation>(
    {
        guildId: { type: String, default: "" },
        user: { type: String, default: "" },
        reason: { type: String, default: "" },
        time: { type: Number, default: 0 },
        date: { type: Number, default: Date.now },
        by: { type: String, default: "" },
        type: { type: String, enum: ["text", "voice"], default: "text" }
    },
    { timestamps: true }
);

MutedUsersSchema.index({ guildId: 1, user: 1 });

const MutedUsersModel = model<IMutedUsersInformation>('muted_users', MutedUsersSchema);

export default MutedUsersModel;
