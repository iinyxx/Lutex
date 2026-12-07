import mongoose, { Document, Schema } from 'mongoose';

export interface IWelcomerTextInformation extends Document {
    guildId: string;
    enabled: boolean;
    normal: string;
    bot: string;
    self: string;
    vanity: string;
    unknown: string;
    channel: string;
}

const welcomerSchema = new Schema<IWelcomerTextInformation>(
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

const WelcomerModel = mongoose.model<IWelcomerTextInformation>('welcomer', welcomerSchema);
export default WelcomerModel