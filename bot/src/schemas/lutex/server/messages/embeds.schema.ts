import type { APIEmbed } from 'discord-api-types/v10';
import mongoose, { Schema, Model } from 'mongoose';

interface APIEmbedWithId extends APIEmbed {
    id: string;
    guildId: string;
    label: string;
    channel: string;
    content: string;
}

const apiEmbedSchema = new Schema<APIEmbedWithId>({
    id: {
        type: String,
        required: true,
        default: () => Array(10).fill(null).map(() => {
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
            return chars.charAt(Math.floor(Math.random() * chars.length));
        }).join(''),
    },
    content: { type: String },
    guildId: { type: String, required: true },
    label: { type: String, required: true },
    channel: { type: String, required: true },
    title: { type: String },
    type: { type: String },
    description: { type: String },
    url: { type: String },
    timestamp: { type: String },
    color: { type: Number },
    footer: {
        text: { type: String, required: false },  // Made optional
        icon_url: { type: String },
    },
    image: {
        url: { type: String, required: false },
        proxy_url: { type: String },
        height: { type: Number },
        width: { type: Number },
    },
    thumbnail: {
        url: { type: String, required: false },
        proxy_url: { type: String },
        height: { type: Number },
        width: { type: Number },
    },
    video: {
        url: { type: String, required: false },  // Made optional
        height: { type: Number },
        width: { type: Number },
    },
    author: {
        name: { type: String, required: false },  // Made optional
        url: { type: String },
        icon_url: { type: String },
    },
    fields: [
        {
            name: { type: String, required: true },
            value: { type: String, required: true },
            inline: { type: Boolean },
        },
    ],
});


apiEmbedSchema.index({ guildId: 1, id: 1 });

const EmbedModel: Model<APIEmbedWithId> = mongoose.model<APIEmbedWithId>('embeds', apiEmbedSchema);

export default EmbedModel;
