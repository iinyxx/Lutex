import { Document, Schema, model } from 'mongoose';

export interface IXpInformation extends Document {
    guildId: string;
    user: string;
    text: number;
    lastTextLevelUp: number;
    voice: number;
    lastVoiceLevelUp: number;
}

const memberXpSchema = new Schema<IXpInformation>(
    {
        guildId: { type: String, default: "", required: true },
        user: { type: String, default: "" },
        text: { type: Number, default: 0 },
        lastTextLevelUp: { type: Number, default: () => Date.now() },
        voice: { type: Number, default: 0 },
        lastVoiceLevelUp: { type: Number, default: () => Date.now() }
    },
);

memberXpSchema.index({ guildId: 1, user: 1 });
memberXpSchema.index({ guildId: 1, text: -1 });
memberXpSchema.index({ guildId: 1, voice: -1 });

const ServerMembersXpModel = model<IXpInformation>('leveling-xp', memberXpSchema);

export default ServerMembersXpModel;
