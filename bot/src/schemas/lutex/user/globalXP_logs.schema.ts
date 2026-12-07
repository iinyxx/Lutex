import mongoose, { model, Schema } from "mongoose";

interface SchemaType {
    user: string;
    xp: number;
    date: Date;
}

const SchemaModel = new Schema<SchemaType>({
    user: { type: String, required: true },
    xp: { type: Number, default: 0 },
    date: { type: Date, default: () => new Date() },
});

SchemaModel.index({ user: 1, date: -1 });

const GlobalXPLogs = mongoose.models['xp-logs']
    ? mongoose.model<SchemaType>('xp-logs')
    : model<SchemaType>('xp-logs', SchemaModel);

export default GlobalXPLogs;