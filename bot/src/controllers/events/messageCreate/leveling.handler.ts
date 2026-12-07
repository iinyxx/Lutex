import GetLevelInformationFromXp from "@functions/javascript/leveling_functions/leveling_functions";
import ms from "@functions/javascript/time_functions/ms";
import translate from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import LevelingXpLogs from "@schemas/lutex/server/leveling_xp_logs.schema";
import ServerMembersXpModel from "@schemas/lutex/server/messages/members_xp.schema";
import LevelingModel from "@schemas/lutex/server/server_levels.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  Message,
  MessageActionRowComponentBuilder,
  TextChannel,
} from "discord.js";
import { replaceKeys } from "@functions/javascript/utils";

export default async function ServerTextLevelingHandler({
  message,
  xp,
}: {
  message: Message;
  xp: number;
}) {
  const { author, guild, member, channel } = message;
  if (!guild || !member) return;
  if (author.bot) return;

  const { roles } = member;
  const pluginEnabled = await PluginsSchema.findOne({
    guildId: guild.id,
    name: "leveling",
    enabled: true,
  });
  if (!pluginEnabled) return;

  const serverTextLeveling = await LevelingModel.findOne({
    guildId: guild.id,
  });
  if (!serverTextLeveling || serverTextLeveling.text.enabled === false) return;

  const levelingSettings = serverTextLeveling.text.settings;

  if (levelingSettings.roles.length > 0) {
    const hasRole = levelingSettings.roles.some((role) => roles.cache.has(role));
    const roleAllowed = levelingSettings.rolesType === "enabled" ? hasRole : !hasRole;
    if (!roleAllowed) return;
  }

  if (levelingSettings.channels.length > 0) {
    const channelSelected = levelingSettings.channels.includes(channel.id);
    const channelAllowed =
      levelingSettings.channelsType === "enabled" ? channelSelected : !channelSelected;
    if (!channelAllowed) return;
  }

  let userRate = serverTextLeveling.text.rate.global;

  const userRoles = roles.cache.filter((role) =>
    serverTextLeveling.text.rate.roles.some((r) => r.role === role.id),
  );
  const highestRole =
    Array.from(userRoles).length > 0
      ? Array.from(userRoles)
          .map(([, role]) => role)
          .sort((a, b) => b.position - a.position)[0]
      : undefined;

  userRate =
    serverTextLeveling.text.rate.roles.find((rate) => rate.role === highestRole?.id)?.rate ??
    userRate;

  xp = userRate > 0 ? Math.max(1, Math.floor((userRate * xp) / 100)) : 0;
  if (xp === 0) return;

  const userServerXp = await ServerMembersXpModel.findOneAndUpdate(
    { user: author.id, guildId: guild.id },
    {
      $inc: { text: xp },
    },
    {
      returnDocument: "after",
      upsert: true,
      setDefaultsOnInsert: true,
    },
  );

  const oneMinuteAgo = new Date(Date.now() - 60000);
  await LevelingXpLogs.updateOne(
    { user: author.id, guild: guild.id, date: { $gte: oneMinuteAgo } },
    { $inc: { text: xp }, guild: guild.id },
    { upsert: true },
  );

  const levelUpChannel = guild.channels.cache.get(serverTextLeveling.text.messages.channel);
  // if (!levelUpChannel) return;

  const oldLevelInfo = GetLevelInformationFromXp({
    xp: userServerXp.text - xp,
    levels: serverTextLeveling.text.levels,
  });
  const levelInfo = GetLevelInformationFromXp({
    xp: userServerXp.text,
    levels: serverTextLeveling.text.levels,
  });

  if (oldLevelInfo.level === levelInfo.level) return;

  const minXP = levelInfo.oldLevel?.totalXP ?? 0;
  const maxXP = levelInfo.nextLevel?.totalXP ?? Infinity;

  const score = userServerXp.text;
  const userRank =
    score < minXP || score >= maxXP
      ? 0
      : 1 +
        (await ServerMembersXpModel.countDocuments({
          guildId: guild.id,
          text: { $gt: score, $lt: maxXP },
        }));

  const NextLevelRole = guild.roles.cache.get(`${levelInfo.nextLevelRole?.reward}`);
  const previousRole = guild.roles.cache.get(`${levelInfo.oldLevelRole?.reward}`);
  const currentRole = guild.roles.cache.get(`${levelInfo.currentLevelRole?.reward}`);

  const serverSettings = await ServersSchema.findOne({ serverId: guild.id });
  const lang = (serverSettings?.language as AvailableLanguages) ?? "en";

  const replacements = {
    userName: author.username,
    userGlobalName: author.globalName ?? "",
    user: `<@${author.id}>`,
    userXP: userServerXp.text.toString(),
    levelOld: (levelInfo.oldLevel?.level ?? 0).toString(),
    level: levelInfo.level.toString(),
    levelNext: (levelInfo.nextLevel?.level ?? "Max").toString(),
    levelRank: userRank.toString(),
    nextXP: (levelInfo.nextLevel?.xp ?? 0).toString(),
    nextRole: `${levelInfo.nextLevelRole?.level != null ? levelInfo.nextLevelRole.level : ""}`,
    nextRoleName: `${NextLevelRole?.name ?? ""}`,
    nextRoleMention: NextLevelRole ? `<@&${NextLevelRole?.id}>` : "",
    rolePrevious: `${levelInfo.oldLevelRole?.level != null ? levelInfo.oldLevelRole.level : ""}`,
    rolePreviousName: `${previousRole?.name ?? ""}`,
    rolePreviousMention: previousRole ? `<@&${previousRole?.id}>` : "",
    roleCurrent: `${levelInfo.currentLevelRole?.level ?? 0}`,
    roleCurrentName: `${currentRole?.name ?? ""}`,
    roleCurrentMention: currentRole ? `<@&${currentRole?.id}>` : "",
    levelUpTime:
      Math.floor(ms((Date.now() - userServerXp.lastTextLevelUp).toString()) / 1000).toString() +
      " " +
      translate({ to: lang, key: "leveling.minutes" }),
  };

  const allOldRoles = serverTextLeveling.text.levels
    .filter((level, idx) => levelInfo.level > idx + 1 && level.RemoveOnHigherReward === true)
    ?.map((level) => level.reward);

  levelInfo.oldLevelRole?.RemoveOnHigherReward &&
    (await member.roles.remove(allOldRoles).catch((_err) => {}));
  levelInfo.currentLevelRole?.reward &&
    !member.roles.cache.has(currentRole?.id ?? "") &&
    (await member.roles.add(currentRole?.id ?? "").catch((_err) => {}));

  const levelupmessage = replaceKeys(serverTextLeveling.text.messages.message, replacements);
  if (levelUpChannel && levelUpChannel.isSendable())
    await (levelUpChannel as TextChannel)?.send(levelupmessage).catch((_err) => {});

  if (serverTextLeveling.text.messages.dm.enabled) {
    const dmChannel = await author.createDM();
    if (!dmChannel) return;
    const dmMessage = replaceKeys(serverTextLeveling.text.messages.dm.message, replacements);

    try {
      const sentFromButton = new ButtonBuilder()
        .setStyle(ButtonStyle.Link)
        .setLabel(`${translate({ to: lang, key: "leveling.from" })}: ${guild.name}`)
        .setURL(``);

      const row = new ActionRowBuilder<MessageActionRowComponentBuilder>().setComponents([
        sentFromButton,
      ]);

      await dmChannel.send({ content: dmMessage, components: [row] }).catch((_err) => {});
    } catch {}
  }

  userServerXp.lastTextLevelUp = Date.now();
  await userServerXp.save();
}
