import mongoose, { Document, Schema } from 'mongoose';

interface ICommandInformation extends Document {
    name: string;
    category: string;
    description: string;
    usages: any[];
    examples: any[];
}

const commandsInformationsModel = new Schema<ICommandInformation>(
    {
        name: { type: String, default: "" },
        category: { type: String, default: "" },
        description: { type: String, default: "" },
        usages: { type: [String], default: [] },
        examples: { type: [String], default: [] },
    },
    { timestamps: true }
)

const cmdInfoSchema = mongoose.model<ICommandInformation>('commandsInformations', commandsInformationsModel);
export default cmdInfoSchema