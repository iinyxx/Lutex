import type { BotRuntime } from "@classes/custom/botRuntime";
import ms from "@functions/javascript/time_functions/ms";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import AntiRaidModel from "@schemas/lutex/server/server_raid.schema";
import { BanUser } from "@controllers/utilities/member_ban.handler";
import memberMuteHandler from "@controllers/utilities/member_mute.handler";
import { GuildMember, TextChannel } from "discord.js";

export default {
  event: "JoinRaidActivated",
    target: "internal",
    run: eventHandler,
} as LutexEventsConfig;

async function eventHandler(runtime: BotRuntime, guildId, users) {
  try {
    const raidDate = Date.now();

    const guildRaidSettings = await AntiRaidModel.findOne({
      guildId: guildId,
      "joinSpam.enabled": true,
    });
    if (!guildRaidSettings) return;
    const raidSettings = guildRaidSettings.joinSpam.settings;

    const guild = runtime.discord.guilds.cache.get(guildId);
    if (!guild) return;

    if (guildRaidSettings.joinSpam.message.channel) {
      const logChannel = guild.channels.cache.get(
        guildRaidSettings.joinSpam.message.channel
      ) as TextChannel;
      if (!logChannel) return;
      try {
        await logChannel.send({
          content: guildRaidSettings.joinSpam.message.start
            .split("[count]")
            .join(users.length.toString())
            .split("[raidStarted]")
            .join(`${Math.floor(raidDate / 1000)}`),
        });
      } catch (err) {
        console.log(err);
      }
    }

    const punishmentType = raidSettings.action;
    const punishmentTime = ms(raidSettings.actionDuration.split("_").join(""));
    const members: GuildMember[] = [];
    let actions = 0;

    const punishmentPromises = users.map(async (user) => {
      try {
        const member = await guild.members.fetch(user.id);
        if (!member) return;

        if (members.find((m) => m.id === member.id)) return;
        members.push(member);

        try {
          if (punishmentType === "kick") {
            await member.kick("Join raid");
            actions++;
          } else if (punishmentType === "ban") {
            const banned = await BanUser(runtime, {
              member,
              time: punishmentTime,
              reason: "Join raid",
              message_time: 0,
            });
            if (banned) actions++;
          } else if (punishmentType === "mute") {
            const muteTime = punishmentTime === 0 ? null : punishmentTime;
            const muted = await memberMuteHandler(runtime, {
              member: member,
              muteTime: muteTime,
              reason: "Join raid",
              by: runtime.discord.user?.id ?? "",
            });
            if (muted.success) actions++;
          } else if (punishmentType === "timeout") {
            const timeoutTime = Math.max(
              1000,
              Math.min(punishmentTime, 28 * 24 * 60 * 60 * 1000)
            );
            await member.timeout(timeoutTime, "Join raid");
            actions++;
          }
        } catch {}
      } catch (err) {
        console.log(err);
      }
    });

    await Promise.all(punishmentPromises);

    runtime.events.emitEvent(
      "JoinRaidDeactivated",
      guildId,
      members,
      raidDate,
      guildRaidSettings,
      guild,
      actions
    );
  } catch (err) {
    console.log(err);
  }
}
