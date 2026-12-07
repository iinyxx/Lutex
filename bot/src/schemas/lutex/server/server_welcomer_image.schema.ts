import mongoose, { Document, Schema } from 'mongoose';

interface TextElement {
    width: number;
    x: number;
    y: number;
    text: string;
    fontSize: number;
    wrap: boolean;
    align: "left" | "center" | "right";
    color: string;
}

interface ImagesElements {
    height: number;
    width: number;
    radius: number;
    x: number;
    y: number;
    enabled: boolean;
}

interface Canvas {
    height: number;
    width: number;
    background: {
        type: 1 | 2; // 1 for transparent, 2 for image
        url: string;
    };
    texts: TextElement[];
    userImage: ImagesElements;
    guildImage: ImagesElements;
}

export interface IWelcomerInformation extends Document {
    guildId: string;  // Added guildId field
    enabled: boolean;
    type: 1 | 2 | 3; // after text - before text - channel
    channel: string;
    canvas: Canvas;
}

const textElementSchema = new Schema<TextElement>({
    width: { type: Number, required: true },
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    text: { type: String, required: true },
    fontSize: { type: Number, required: true },
    wrap: { type: Boolean, required: true },
    align: { type: String, enum: ["left", "center", "right"], required: true },
    color: { type: String, required: true }
});

const imagesElementSchema = new Schema<ImagesElements>({
    height: { type: Number, required: true },
    width: { type: Number, required: true },
    radius: { type: Number, required: true },
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    enabled: { type: Boolean, required: true }
});

const canvasSchema = new Schema<Canvas>({
    height: { type: Number, required: true },
    width: { type: Number, required: true },
    background: {
        type: {
            type: Number,
            enum: [1, 2],
            required: true
        },
        url: { type: String, required: true }
    },
    texts: { type: [textElementSchema], required: true },
    userImage: { type: imagesElementSchema, required: true },
    guildImage: { type: imagesElementSchema, required: true }
});

const welcomerImageSchema = new Schema<IWelcomerInformation>(
    {
        guildId: { type: String, index: true, required: true },
        enabled: { type: Boolean, default: false },
        type: { type: Number, enum: [1, 2, 3], default: 1 },
        channel: { type: String, required: true },
        canvas: { type: canvasSchema, required: true }
    },
    { timestamps: true }
);

const WelcomerImageModel = mongoose.model<IWelcomerInformation>('welcomer-images', welcomerImageSchema);
export default WelcomerImageModel;