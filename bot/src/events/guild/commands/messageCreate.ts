import checkForPrefix from "@collectors/commands/checkForPerfix";
import type { BotRuntime } from "@classes/custom/botRuntime";
import globalEventsConfig from "@interfaces/globalEvents";
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, Message } from "discord.js";
import config from "@config";
import handleAntiMessageRaid from "@collectors/events/Messages/AntiRaid/message.antiraid.collector";
import autoReplyHandler from "@controllers/events/messageCreate/auto_reply.handler";
import ServerTextLevelingHandler from "@controllers/events/messageCreate/leveling.handler";
import AutomodHandler from "@collectors/events/Messages/automod/automod.collector";
import {
  AdjustChannelSpeed,
  AutomodChannelsSpeedAdd,
} from "@collectors/events/Messages/automod/ChannelSpeed.handler";
import handleEveryoneProtection from "@controllers/system/protection/types/Mention_everyone_controller";
import translate from "@functions/javascript/translations/translate";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import AvailableLanguages from "@interfaces/AvailableLanguages";

export default {
  event: "messageCreate",
  run: async (runtime: BotRuntime, message: Message) => {
    const { author } = message;
    if (!message.guild || !message.member || !message.guild.id) return;
    void handleBotMention(runtime, message);

    if (message.author.bot) return;

    runtime.services.xp.messageAdd(author.id, message.content);
    const xp = runtime.services.xp.getXP(author.id);

    checkForPrefix(runtime, message);
    if (xp > 0) {
      ServerTextLevelingHandler({ message, xp });
    }

    autoReplyHandler({ message });
    handleAntiMessageRaid(runtime, { message });
    AutomodHandler(runtime, message);
    AutomodChannelsSpeedAdd({
      runtime,
      channel: message.channel.id,
      guild: message.guild.id,
      member: message.member,
    });
    AdjustChannelSpeed(runtime, message.guild.id, message.channel.id);
    handleEveryoneProtection(runtime, { message });
  },
} as globalEventsConfig;

async function handleBotMention(runtime: BotRuntime, message: Message) {
  const { guild } = message;
  if (!runtime.discord.user) return;
  if (!message.mentions.users.has(runtime.discord.user.id)) return;
  if (message.reference !== null) return;
  const serverSettings = await ServersSchema.findOneAndUpdate(
    { serverId: guild?.id ?? "" },
    {},
    { upsert: true, returnDocument: "after" },
  );
  const serverLanguage = serverSettings.language;
  const embed = new EmbedBuilder()
    .setAuthor({
      name: runtime.discord.user.username,
      iconURL: runtime.discord.user.displayAvatarURL({ size: 2048 }),
    })
    .setTimestamp()
    .setTitle(
      translate({
        to: serverLanguage as AvailableLanguages,
        key: "utilities.botMention.embed.title",
      }),
    )
    .setColor(config.defaultEmbedColor)
    .setThumbnail(
      guild ? guild.iconURL({ size: 2048 }) : runtime.discord.user.displayAvatarURL({ size: 2048 }),
    )
    .setDescription(
      translate({
        to: serverLanguage as AvailableLanguages,
        key: "utilities.botMention.embed.description",
      })
        .split("[prefix]")
        .join(`**${serverSettings.prefix.length === 0 ? "/" : serverSettings.prefix}**`),
    );

  const serverInviteButton = new ButtonBuilder()
    .setLabel(
      translate({
        to: serverLanguage as AvailableLanguages,
        key: "utilities.botMention.button.support",
      }),
    )
    .setStyle(ButtonStyle.Link)
    .setURL(config.utilities.supportURL);

  const addMeButton = new ButtonBuilder()
    .setLabel(
      translate({
        to: serverLanguage as AvailableLanguages,
        key: "utilities.botMention.button.invite",
      }),
    )
    .setStyle(ButtonStyle.Link)
    .setURL(config.utilities.invite);

  const dashboardButton = new ButtonBuilder()
    .setLabel(
      translate({
        to: serverLanguage as AvailableLanguages,
        key: "utilities.botMention.button.dashboard",
      }),
    )
    .setStyle(ButtonStyle.Link)
    .setURL(config.utilities.website);

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents([
    addMeButton,
    serverInviteButton,
    dashboardButton,
  ]);

  await message.reply({ embeds: [embed], components: [row] }).catch(() => {});
}
