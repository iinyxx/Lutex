import { Document, Schema, model } from 'mongoose';


export interface IBannedUsersInformation extends Document {
    guildId: string;
    user: string;
    time: number;
    date: number;
}

const BannedUsersSchema = new Schema<IBannedUsersInformation>(
    {
        guildId: { type: String, default: "" },
        user: { type: String, default: "" },
        time: { type: Number, default: 0 },
        date: { type: Number, default: Date.now },
    },
    { timestamps: true }
);

BannedUsersSchema.index({ guildId: 1, user: 1 });

const BannedUsersModel = model<IBannedUsersInformation>('banned_users', BannedUsersSchema);

export default BannedUsersModel;
