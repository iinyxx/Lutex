import mongoose, { model, Schema } from "mongoose";

interface SchemaType {
    guild: string;
    from: string;
    to: string;
    reason: string;
    id: string;
    date: Date;
}

const SchemaModel = new Schema<SchemaType>({
    guild: { type: String, required: true },
    from: { type: String, required: true },
    to: { type: String, required: true },
    reason: { type: String, required: true },
    id: { type: String, default: "" },
    date: { type: Date, default: () => new Date() },
});

SchemaModel.pre('save', async function () {
    if (!this.isNew) return;

    try {
        const warningModel = mongoose.model('server-warnings');
        const count = await warningModel.countDocuments({ guild: this.guild });
        this.id = (count + 1).toString();
    } catch (error) {
        throw error;
    }
});

// Fixed model name consistency
SchemaModel.index({ guild: 1, to: 1 });

const ServerWarningsModel = mongoose.models['server-warnings']
    ? mongoose.model('server-warnings', SchemaModel)
    : model('server-warnings', SchemaModel);

export default ServerWarningsModel;
