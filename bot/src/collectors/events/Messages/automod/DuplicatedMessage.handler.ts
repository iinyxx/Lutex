import type { BotRuntime } from "@classes/custom/botRuntime";
import ms from "@functions/javascript/time_functions/ms";
import translate from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { AutoModInterface } from "@schemas/lutex/server/server_automod.schema";
import { BanUser } from "@controllers/utilities/member_ban.handler";
import memberMuteHandler from "@controllers/utilities/member_mute.handler";
import warnUser from "@controllers/utilities/member_warn.handler";
import { Message } from "discord.js";

export default async function CheckDuplicatedMessage({
  runtime,
  message,
  settings,
  lang,
}: {
  runtime: BotRuntime;
  settings: AutoModInterface["repeated_message"];
  message: Message;
  lang: AvailableLanguages;
}) {
  try {
    if (!message.guild || !message.member) return;

    const { member, guild } = message;

    if (message.content.length <= settings.minwords) return; // change text from the dashboard

    const roles = member.roles;

    if (settings.targets.roles.length > 0) {
      if (settings.targets.rolesState === "disabled") {
        const hasRole = settings.targets.roles.some((role) =>
          roles.cache.has(role)
        );
        if (!hasRole) return;
      } else {
        const hasRole = settings.targets.roles.some((role) =>
          roles.cache.has(role)
        );
        if (hasRole) return;
      }
    }

    if (settings.targets.channel.length > 0) {
      if (settings.targets.channelsState === "disabled") {
        if (!settings.targets.channel.includes(message.channel.id)) return;
      } else {
        if (settings.targets.channel.includes(message.channel.id)) return;
      }
    }

    runtime.services.duplicatedMessages.addMessage(
      member.user.id,
      guild.id,
      message.content
    );
    const totalUsersettingss = runtime.services.duplicatedMessages.checkAndReset(
      member.user.id,
      guild.id,
      ms("1m")
    );

    if (totalUsersettingss < settings.nomessages) return;

    if (settings.messageAction.delete) await message.delete().catch(() => {});

    const time = settings.userAction.time;
    const unit = time?.split("_")[1];
    const number = time?.split("_")[0];
    const punishmentTime = ms(`${number}${unit}`);

    const punishmentType = settings.userAction.punishment;

    if (!runtime.discord.user) return;

    if (settings.userAction.warn) {
      warnUser({
        from: runtime.discord.user,
        to: message.author,
        reason: translate({ to: lang, key: "automod.dupli_message.warn" }),
        guild: message.guild,
      });
    }

    try {
      if (punishmentType === "kick") {
        await member.kick("Automod Duplicated Messages");
      } else if (punishmentType === "ban") {
        await BanUser(runtime, {
          member,
          time: punishmentTime,
          reason: "Automod Duplicated Messages",
          message_time: 0,
        });
      } else if (punishmentType === "mute") {
        const muteTime = punishmentTime === 0 ? null : punishmentTime;
        await memberMuteHandler(runtime, {
          member: member,
          muteTime: muteTime,
          reason: "Automod Duplicated Messages",
          by: runtime.discord.user.id,
        });
      } else if (punishmentType === "timeout") {
        const timeoutTime = Math.max(
          1000,
          Math.min(punishmentTime, 28 * 24 * 60 * 60 * 1000)
        );
        await member.timeout(timeoutTime, "Automod Duplicated Messages");
      }
    } catch {}
  } catch (err) {
    console.log(err);
  }
}
