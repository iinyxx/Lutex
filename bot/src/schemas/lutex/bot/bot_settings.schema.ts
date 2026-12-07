import mongoose, { Schema } from "mongoose";

const botSettingsModel = new Schema(
  {
    guildsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const botSettingsSchema = mongoose.model("botSettings", botSettingsModel);
export default botSettingsSchema;
