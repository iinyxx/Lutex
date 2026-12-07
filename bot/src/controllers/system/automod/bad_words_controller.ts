import type { BotRuntime } from "@classes/custom/botRuntime";
import ms from "@functions/javascript/time_functions/ms";
import translate from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { AutoModInterface } from "@schemas/lutex/server/server_automod.schema";
import { BanUser } from "@controllers/utilities/member_ban.handler";
import memberMuteHandler from "@controllers/utilities/member_mute.handler";
import warnUser from "@controllers/utilities/member_warn.handler";
import { Message, TextChannel } from "discord.js";

export default async function BadwordsController({
  runtime,
  settings,
  message,
  lang,
}: {
  runtime: BotRuntime;
  settings: AutoModInterface["badwords"];
  message: Message;
  lang: AvailableLanguages;
}) {
  try {
    const { words, messageAction, targets, userAction } = settings;
    const { member, channel, guild } = message;
    if (!member || !channel || !guild) return;

    if (targets.roles.length > 0) {
      if (targets.rolesState === "disabled") {
        const hasRole = targets.roles.some((role) =>
          member.roles.cache.has(role)
        );
        if (!hasRole) return;
      } else {
        const hasRole = targets.roles.some((role) =>
          member.roles.cache.has(role)
        );
        if (hasRole) return;
      }
    }

    if (targets.channel.length > 0) {
      if (targets.channelsState === "disabled") {
        if (!targets.channel.includes(channel.id)) return;
      } else {
        if (targets.channel.includes(channel.id)) return;
      }
    }

    const badWordIncluded = words.some((word) =>
      message.content.includes(word)
    );
    if (!badWordIncluded) return;

    if (messageAction.delete) {
      await message.delete().catch(() => {});
      await (channel as TextChannel)
        .send(
          `${member}, ${translate({
            to: lang,
            key: "automod.badwords.not_allowed",
          })}`
        )
        .then((m) => {
          setTimeout(() => {
            m.delete().catch(() => {});
          }, 4000);
        });
    }

    if (!runtime.discord.user) return;
    if (userAction.warn) {
      warnUser({
        from: runtime.discord.user,
        to: message.author,
        reason: translate({ to: lang, key: "automod.dupli_text.warn" }),
        guild: guild,
      });
    }

    const time = userAction.time;
    const unit = time?.split("_")[1];
    const number = time?.split("_")[0];
    const punishmentTime = ms(`${number}${unit}`);
    const timeoutTime = Math.max(
      1000,
      Math.min(punishmentTime, 28 * 24 * 60 * 60 * 1000)
    );

    const punishment = userAction.punishment;

    try {
      if (punishment === "kick") {
        await member.kick("Bad words");
      } else if (punishment === "ban") {
        await BanUser(runtime, {
          member,
          time: 0,
          reason: "Bad words",
          message_time: 0,
        });
      } else if (punishment === "mute") {
        await memberMuteHandler(runtime, {
          member: member,
          muteTime: timeoutTime,
          reason: "Bad words",
          by: runtime.discord.user.id,
        });
      } else if (punishment === "timeout") {
        await member.timeout(timeoutTime, "Bad words");
      }
    } catch {}
  } catch (err) {
    console.log(err);
  }
}
