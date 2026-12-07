import mongoose, { Document, Schema } from 'mongoose';

export interface IInvite extends Document {
    guildId: string;
    code: string;
    channelId: string;
    inviterId: string;
    uses: number;
    maxUses: number;
    maxAge: number;
    temporary: boolean;
    vanity: boolean;
    joinedMembers: string[];
    leftMembers: string[];
    fakeMembers: string[];
}

const inviteSchema = new Schema<IInvite>({
    guildId: { type: String, default: "", },
    code: { type: String, default: "", },
    channelId: { type: String, default: "", },
    inviterId: { type: String, default: "", },
    uses: { type: Number, default: 0 },
    maxUses: { type: Number, default: 0 },
    maxAge: { type: Number, default: 0 },
    temporary: { type: Boolean, default: false },
    vanity: { type: Boolean, default: false },
    joinedMembers: { type: [String], default: [] },
    leftMembers: { type: [String], default: [] },
    fakeMembers: { type: [String], default: [] },
}, { timestamps: true });

inviteSchema.index({ guildId: 1, code: 1 });

const inviteModel = mongoose.model<IInvite>('server-invites', inviteSchema);

export default inviteModel;
