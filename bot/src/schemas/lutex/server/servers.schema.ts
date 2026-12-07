import mongoose, { Document, Schema } from 'mongoose';

export interface IServerInformation extends Document {
    language: string;
    serverId: string;
    prefix: string;
}

const serversModel = new Schema<IServerInformation>(
    {
        language: { type: String, default: "en" },
        serverId: { type: String, default: "", unique: true },
        prefix: { type: String, default: "!" }
    },
    { timestamps: true }
)

const ServersSchema = mongoose.model<IServerInformation>('servers', serversModel);
export default ServersSchema