import mongoose, { Document, Schema } from 'mongoose';

interface IPluginInformation extends Document {
    guildId: string;
    enabled: boolean;
    name: string;
}

const pluginsModel = new Schema<IPluginInformation>(
    {
        guildId: { type: String, index: true, default: "" },
        enabled: { type: Boolean, default: false },
        name: { type: String, default: "" },
    },
    { timestamps: true }
)

const PluginsSchema = mongoose.model<IPluginInformation>('plugins', pluginsModel);
export default PluginsSchema