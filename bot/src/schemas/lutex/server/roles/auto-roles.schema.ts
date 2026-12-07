import { Document, Schema, model } from 'mongoose';

interface CustomInvite {
    invite: string;
    enabled: boolean;
    title: string;
    roles: string[];
}

const CustomInviteSchema = new Schema<CustomInvite>(
    {
        invite: { type: String, required: true, default: "" },
        enabled: { type: Boolean, required: true, default: false },
        title: { type: String, required: true, default: "" },
        roles: { type: [String], default: [] },
    },
    { _id: false }
);

const RolesSchema = new Schema(
    {
        enabled: { type: Boolean, required: true, default: false },
        roles: { type: [String], default: [] },
    },
    { _id: false }
);

interface RolesProps {
    enabled: boolean;
    roles: string[];
}

export interface IAutoRolesInformation extends Document {
    guildId: string;
    bots: RolesProps;
    members: RolesProps;
    custom: CustomInvite[];
}

const AutoRolesModel = new Schema<IAutoRolesInformation>(
    {
        guildId: { type: String, index: true, default: "", required: true },
        bots: { type: RolesSchema, required: true, default: { enabled: false, roles: [] } },
        members: { type: RolesSchema, required: true, default: { enabled: false, roles: [] } },
        custom: {
            type: [CustomInviteSchema],
            required: true,
            default: [],
        },
    },
    { timestamps: true }
);

const AutoRolesSchema = model<IAutoRolesInformation>('auto-roles', AutoRolesModel);

export default AutoRolesSchema;
