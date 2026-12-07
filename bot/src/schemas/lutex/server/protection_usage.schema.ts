import mongoose, { Document, Schema, Model } from 'mongoose';

export interface ProtectionUsageInterface extends Document {
    guildId: string;
    user: string;
    type: string;
    date: number;
}

const ProtectionUsageSchema = new Schema<ProtectionUsageInterface>(
    {
        guildId: { type: String, default: "" },
        user: { type: String, default: "" },
        type: { type: String, default: "" },
        date: { type: Number, default: () => Date.now() },
    }
);

ProtectionUsageSchema.index({ guildId: 1, user: 1, type: 1 });

const ProtectionUsageModel: Model<ProtectionUsageInterface> = mongoose.model<ProtectionUsageInterface>('protection-usage', ProtectionUsageSchema);

export default ProtectionUsageModel;