import { model, Schema } from "mongoose";

interface SchemaType {
    guild: string,
    user: string,
    points: number;
}

const SchemaModel = new Schema<SchemaType>({
    guild: { type: String, default: "" },
    user: { type: String, default: "" },
    points: { type: Number, default: 0 }
})

const ServerPointsSchema = model<SchemaType>('servers-points', SchemaModel);

export default ServerPointsSchema