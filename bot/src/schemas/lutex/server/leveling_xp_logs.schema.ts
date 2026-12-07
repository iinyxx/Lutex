import { model, Schema } from "mongoose";

interface SchemaType {
    guild: string;
    user: string;
    text: number;
    voice: number;
    date: Date;
}

const SchemaModel = new Schema<SchemaType>({
    guild: { type: String, required: true },
    user: { type: String, required: true },
    text: { type: Number, default: 0 },
    voice: { type: Number, default: 0 },
    date: { type: Date, default: () => new Date() },
});

SchemaModel.index({ guild: 1, user: 1, date: -1 });
SchemaModel.index({ guild: 1, date: -1 });

const LevelingXpLogs = model<SchemaType>('guild-leveling-xp-log', SchemaModel, 'xp-logs');

export default LevelingXpLogs;