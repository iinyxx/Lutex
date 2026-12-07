import { Document, Schema, model } from 'mongoose';

const RolesSchema = new Schema(
    {
        id: { type: String, required: true },
        permission: { type: Number, enum: [0, 1, 2], required: true },
        // expiresAt: { type: Date, required: true },
    },
    { _id: false }
);

interface RolesProps {
    id: string;
    permission: 0 | 1 | 2;
    // expiresAt: Date;
}

export interface IDashPermsInformation extends Document {
    guildId: string;
    page: string;
    roles: RolesProps[];
}

const dashPermsModel = new Schema<IDashPermsInformation>(
    {
        guildId: { type: String, default: "" },
        page: { type: String, default: "" },
        roles: { type: [RolesSchema], default: [] },
    },
    { timestamps: true }
);

dashPermsModel.index({ guildId: 1, page: 1 });

const DashboardPermissionsSchema = model<IDashPermsInformation>('dashboard-permissions', dashPermsModel);

export default DashboardPermissionsSchema;
