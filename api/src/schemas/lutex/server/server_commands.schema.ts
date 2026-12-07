import mongoose, { Document, Schema, Model } from 'mongoose';

export interface ServerCommandsInterface extends Document {
    guildId: string;
    enabled: boolean;
    name: string;
    roles: string[];
    channels: string[];
    rolesState: "enabled" | "disabled";
    channelsState: "enabled" | "disabled";
    shortcuts: string[];
    autodelete: boolean;
    deletetime: boolean;
    deleteafter: number;
    cmddeleteafter: number;
}

const serverCommandsSchema = new Schema<ServerCommandsInterface>(
    {
        guildId: { type: String, index: true, default: "" },
        shortcuts: { type: [String], default: [] },
        enabled: { type: Boolean, default: false },
        name: { type: String, default: "" },
        roles: { type: [String], default: [] },
        channels: { type: [String], default: [] },
        rolesState: { type: String, enum: ["enabled", "disabled"], default: "enabled" },
        channelsState: { type: String, enum: ["enabled", "disabled"], default: "enabled" },
        autodelete: { type: Boolean, default: false },
        deletetime: { type: Boolean, default: false },
        deleteafter: { type: Number, default: 0 },
        cmddeleteafter: { type: Number, default: 0 },
    }
);

const ServerCommandsModel: Model<ServerCommandsInterface> = mongoose.model<ServerCommandsInterface>('commands', serverCommandsSchema);

export default ServerCommandsModel;