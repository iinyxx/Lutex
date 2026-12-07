import type { BotRuntime } from "@classes/custom/botRuntime";
import config from "@config";
import ms from "@functions/javascript/time_functions/ms";
import BotIntervalsModel, { jobIntervals } from "@schemas/lutex/bot/intervals.schema";
import { ChannelMessagesReset } from "../../collectors/events/Messages/automod/ChannelSpeed.handler";
import { scheduleRecurring } from "../../scheduling/timers";
import handleBanReady from "./ready/ban.handler";
import handleMuteReady from "./ready/mute.handler";
import updateVoiceXp from "./ready/updateVoiceXp";
import handleVoiceXP from "@controllers/events/Voice/voice_xp.handler";

export default async function ready(runtime: BotRuntime) {
  console.log(`${runtime.discord.user?.tag} is ready!`);
  for (const guild of runtime.discord.guilds.cache.values()) {
    for (const voiceState of guild.voiceStates.cache.values()) {
      if (voiceState.channelId) {
        handleVoiceXP(runtime, voiceState, voiceState);
      }
    }
  }
  const primary = runtime.cluster.id === 0;
  const bot = config.bot.id;
  const checkpoint = primary ? bot : `${bot}:cluster:${runtime.cluster.id}`;
  // Existing installations stored all dates under the bot ID.
  const legacy = primary ? null : await BotIntervalsModel.findOne({ bot }).lean();
  const defaults = Object.fromEntries(
    Object.entries(jobIntervals).map(([key, time]) => [
      key,
      { time, date: legacy?.[key]?.date ?? Date.now() },
    ]),
  );
  const saved = await BotIntervalsModel.findOneAndUpdate(
    { bot: checkpoint },
    { $setOnInsert: defaults },
    { upsert: true, returnDocument: "after" },
  ).lean();
  const jobs = {
    voice_leveling: () => updateVoiceXp(runtime),
    channel_speed: () => ChannelMessagesReset(runtime),
  };
  function start(key: keyof typeof jobs) {
    const date = saved?.[key]?.date;
    const lastRun = Number.isFinite(date) ? date : Date.now();
    scheduleRecurring(lastRun, ms(jobIntervals[key]), async (started) => {
      await jobs[key]();
      await BotIntervalsModel.updateOne(
        { bot: checkpoint },
        { $set: { [`${key}.date`]: started } },
        { upsert: true },
      );
    });
  }
  start("voice_leveling");
  start("channel_speed");
  await Promise.all([handleBanReady(runtime), handleMuteReady(runtime)]);
}
