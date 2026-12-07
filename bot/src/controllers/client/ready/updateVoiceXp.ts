import type { BotRuntime } from "@classes/custom/botRuntime";
import GetLevelInformationFromXp from "@functions/javascript/leveling_functions/leveling_functions";
import translate from "@functions/javascript/translations/translate";
import ms from "@functions/javascript/time_functions/ms";
import type AvailableLanguages from "@interfaces/AvailableLanguages";
import LevelingXpLogs from "@schemas/lutex/server/leveling_xp_logs.schema";
import ServerMembersXpModel from "@schemas/lutex/server/messages/members_xp.schema";
import LevelingModel from "@schemas/lutex/server/server_levels.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import type { TextChannel } from "discord.js";

interface Replacements {
  [key: string]: string;
}

function replaceKeys(template: string, replacements: Replacements): string {
  return template.replace(/\[([^\]]+)\]/g, (match, key: string) => {
    return key in replacements ? replacements[key] : match;
  });
}

export default async function updateVoiceXp(runtime: BotRuntime) {
  const usersByGuild = new Map<string, ReturnType<typeof runtime.services.voiceXp.getUsers>>();

  for (const user of runtime.services.voiceXp.getUsers()) {
    const users = usersByGuild.get(user.guild) ?? [];
    users.push(user);
    usersByGuild.set(user.guild, users);
  }

  const now = Date.now();
  for (const [guildId, users] of usersByGuild) {
    const dueUsers = users.filter((user) => runtime.services.voiceXp.isReadyForAward(user, now));
    if (dueUsers.length === 0) continue;

    const guild = runtime.discord.guilds.cache.get(guildId);
    if (!guild) {
      runtime.services.voiceXp.removeGuildUsers(guildId);
      continue;
    }

    const hasLevelingPlugin = await PluginsSchema.exists({
      guildId,
      name: "leveling",
      enabled: true,
    });
    if (!hasLevelingPlugin) continue;

    const leveling = await LevelingModel.findOne(
      { guildId },
      { voice: 1 },
    ).lean();
    if (!leveling) continue;
    if (!leveling.voice.enabled) continue;
    for (const voiceUser of dueUsers) {
      const channel = guild.channels.cache.get(voiceUser.channel);
      if (
        !channel?.isVoiceBased() ||
        channel.id === guild.afkChannelId ||
        channel.members.filter(
          (member) =>
            !member.user.bot &&
            !member.voice.selfMute &&
            !member.voice.selfDeaf &&
            !member.voice.serverMute &&
            !member.voice.serverDeaf,
        ).size < 2
      ) {
        runtime.services.voiceXp.markAwarded(voiceUser, now);
        continue;
      }

      const member = channel.members.get(voiceUser.id);
      if (!member) {
        runtime.services.voiceXp.removeUser(voiceUser.id, guildId);
        continue;
      }

      const settings = leveling.voice.settings;
      const memberRoles = member.roles.cache;
      if (settings.roles.length > 0) {
        const hasConfiguredRole = settings.roles.some((roleId) => memberRoles.has(roleId));
        const roleAllowed =
          settings.rolesType === "enabled" ? hasConfiguredRole : !hasConfiguredRole;
        if (!roleAllowed) {
          runtime.services.voiceXp.markAwarded(voiceUser, now);
          continue;
        }
      }

      if (settings.channels.length > 0) {
        const channelAllowed =
          settings.channelsType === "enabled"
            ? settings.channels.includes(channel.id)
            : !settings.channels.includes(channel.id);
        if (!channelAllowed) {
          runtime.services.voiceXp.markAwarded(voiceUser, now);
          continue;
        }
      }

      let rate = leveling.voice.rate.global;
      const matchingRole = Array.from(memberRoles.values())
        .filter((role) => leveling.voice.rate.roles.some((roleRate) => roleRate.role === role.id))
        .sort((a, b) => b.position - a.position)[0];
      if (matchingRole) {
        rate =
          leveling.voice.rate.roles.find((roleRate) => roleRate.role === matchingRole.id)?.rate ??
          rate;
      }

      const baseXp = 6 + Math.floor(Math.random() * 3);
      const xp = Math.floor((baseXp * Math.max(0, rate)) / 100);
      if (xp <= 0) {
        runtime.services.voiceXp.markAwarded(voiceUser, now);
        continue;
      }

      const userXp = await ServerMembersXpModel.findOneAndUpdate(
        { user: member.id, guildId },
        { $inc: { voice: xp } },
        {
          returnDocument: "after",
          upsert: true,
          setDefaultsOnInsert: true,
        },
      );
      runtime.services.voiceXp.markAwarded(voiceUser, now);

      const minuteAgo = new Date(now - ms("1m"));
      await LevelingXpLogs.updateOne(
        {
          user: member.id,
          guild: guildId,
          date: { $gte: minuteAgo },
        },
        { $inc: { voice: xp }, guild: guildId },
        { upsert: true },
      );

      const previousLevel = GetLevelInformationFromXp({
        xp: userXp.voice - xp,
        levels: leveling.voice.levels,
      });
      const currentLevel = GetLevelInformationFromXp({
        xp: userXp.voice,
        levels: leveling.voice.levels,
      });
      if (previousLevel.level === currentLevel.level) continue;

      const minXp = currentLevel.oldLevel?.totalXP ?? 0;
      const maxXp = currentLevel.nextLevel?.totalXP ?? Infinity;
      const score = userXp.voice;
      const rank =
        score < minXp || score >= maxXp
          ? 0
          : 1 +
            (await ServerMembersXpModel.countDocuments({
              guildId,
              voice: { $gt: score, $lt: maxXp },
            }));

      const nextRole = guild.roles.cache.get(currentLevel.nextLevelRole?.reward ?? "");
      const previousRole = guild.roles.cache.get(currentLevel.oldLevelRole?.reward ?? "");
      const currentRole = guild.roles.cache.get(currentLevel.currentLevelRole?.reward ?? "");
      const serverSettings = await ServersSchema.findOne({ serverId: guildId }).lean();
      const language = (serverSettings?.language as AvailableLanguages | undefined) ?? "en";

      const replacements = {
        userName: member.user.username,
        userGlobalName: member.user.globalName ?? "",
        user: `<@${member.id}>`,
        userXP: userXp.voice.toString(),
        levelOld: (currentLevel.oldLevel?.level ?? 0).toString(),
        level: currentLevel.level.toString(),
        levelNext: (currentLevel.nextLevel?.level ?? "Max").toString(),
        levelRank: rank.toString(),
        nextXP: (currentLevel.nextLevel?.xp ?? 0).toString(),
        nextRole: (currentLevel.nextLevelRole?.level ?? "").toString(),
        nextRoleName: nextRole?.name ?? "",
        nextRoleMention: nextRole ? `<@&${nextRole.id}>` : "",
        rolePrevious: (currentLevel.oldLevelRole?.level ?? "").toString(),
        rolePreviousName: previousRole?.name ?? "",
        rolePreviousMention: previousRole ? `<@&${previousRole.id}>` : "",
        roleCurrent: (currentLevel.currentLevelRole?.level ?? 0).toString(),
        roleCurrentName: currentRole?.name ?? "",
        roleCurrentMention: currentRole ? `<@&${currentRole.id}>` : "",
        levelUpTime: `${Math.floor(
          (now - userXp.lastVoiceLevelUp) / 60_000,
        )} ${translate({ to: language, key: "leveling.minutes" })}`,
      };

      const oldRewardRoles = leveling.voice.levels
        .filter((level, index) => currentLevel.level > index + 1 && level.RemoveOnHigherReward)
        .map((level) => level.reward)
        .filter((roleId) => guild.roles.cache.has(roleId));
      if (currentLevel.oldLevelRole?.RemoveOnHigherReward && oldRewardRoles.length > 0) {
        await member.roles.remove(oldRewardRoles).catch(() => undefined);
      }
      if (
        currentRole &&
        currentLevel.currentLevelRole?.reward &&
        !memberRoles.has(currentRole.id)
      ) {
        await member.roles.add(currentRole).catch(() => undefined);
      }

      const levelUpChannel = guild.channels.cache.get(leveling.voice.messages.channel);
      const levelUpMessage = replaceKeys(leveling.voice.messages.message, replacements);
      if (levelUpChannel?.isTextBased() && levelUpChannel.isSendable()) {
        await (levelUpChannel as TextChannel).send(levelUpMessage).catch(() => undefined);
      }

      if (leveling.voice.messages.dm.enabled) {
        const dmMessage = replaceKeys(leveling.voice.messages.dm.message, replacements);
        await member.send(dmMessage).catch(() => undefined);
      }

      userXp.lastVoiceLevelUp = now;
      await userXp.save();
    }
  }
}
