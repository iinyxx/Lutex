import mongoose, { Document, Schema } from "mongoose";

export const jobIntervals = {
  voice_leveling: "1m",
  channel_speed: "1m",
} as const;

interface Time {
  time: string;
  date: number;
}

interface botintervalsinfo extends Document {
  voice_leveling: Time;
  channel_speed: Time;
  bot: string;
}

const BotIntervalsSchema = new Schema<botintervalsinfo>(
  {
    bot: { type: String, unique: true, required: true },
    voice_leveling: {
      time: { type: String, default: jobIntervals.voice_leveling },
      date: {
        type: Number,
        default: Date.now,
      },
    },
    channel_speed: {
      time: { type: String, default: jobIntervals.channel_speed },
      date: {
        type: Number,
        default: Date.now,
      },
    },
  },
  { timestamps: true }
);

const BotIntervalsModel = mongoose.model<botintervalsinfo>(
  "bot-intervals",
  BotIntervalsSchema
);
export default BotIntervalsModel;
