import mongoose, { Document, Schema } from 'mongoose';

export interface IGoodbyeInformation extends Document {
    guildId: string;
    enabled: boolean;
    normal: string;
    bot: string;
    self: string;
    vanity: string;
    unknown: string;
    channel: string;
}

const goodbyeSchema = new Schema<IGoodbyeInformation>(
    {
        guildId: { type: String, index: true, default: "" },
        enabled: { type: Boolean, default: false },
        normal: { type: String, default: "" },
        bot: { type: String, default: "" },
        self: { type: String, default: "" },
        vanity: { type: String, default: "" },
        unknown: { type: String, default: "" },
        channel: { type: String, default: "" }
    },
    { timestamps: true }
)

const GoodbyeModel = mongoose.model<IGoodbyeInformation>('goodbye', goodbyeSchema);
export default GoodbyeModel