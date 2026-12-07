import type { BotRuntime } from "@classes/custom/botRuntime";
import globalEventsConfig from "@interfaces/globalEvents";
import { publishGuildUpdate } from "../../rpc/guildUpdates";
import { Events, type Role, type NonThreadGuildBasedChannel, type DMChannel } from "discord.js";

export default {
  event: "guildUpdate",
  register: registerEvents,
} as globalEventsConfig;

function registerEvents(runtime: BotRuntime) {
runtime.discord.on(Events.GuildUpdate, (_previous, guild) => {
  publishGuildUpdate({
    kind: "guild-updated",
    guildId: guild.id,
    guild: { name: guild.name, description: guild.description, icon: guild.icon, banner: guild.banner, owner_id: guild.ownerId },
  });
});

function publishRole(role: Role) {
  const { guild } = role;
  if (!guild?.id) return;

  const clientPosition = guild.members.me?.roles.highest.position ?? 0;
  const roleUpdate = {
    id: role.id,
    name: role.name,
    color: role.color,
    position: role.position,
    permissions: role.permissions.bitfield.toString(),
    hoist: role.hoist,
    managed: role.managed,
    mentionable: role.mentionable,
    icon: role.icon,
    unicode_emoji: role.unicodeEmoji,
  };

  publishGuildUpdate({ kind: "role-updated", guildId: guild.id, role: roleUpdate, clientPosition });
}

runtime.discord.on(Events.GuildRoleCreate, publishRole);

runtime.discord.on(Events.GuildRoleDelete, (role) => {
  const { guild } = role;
  if (!guild?.id) return;

  const clientPosition = guild.members.me?.roles.highest.position ?? 0;

  publishGuildUpdate({ kind: "role-deleted", guildId: guild.id, roleId: role.id, clientPosition });
});

runtime.discord.on(Events.GuildRoleUpdate, (_previous, role) => publishRole(role));

function publishChannel(channel: NonThreadGuildBasedChannel | DMChannel) {
  if (channel.isDMBased()) return;
  const { guild } = channel;
  if (!guild?.id) return;

  const channelUpdate = {
    ...(channel.toJSON() as Record<string, unknown>),
    id: channel.id,
    name: channel.name,
    type: channel.type,
    position: channel.position,
    parent_id: channel.parentId,
  };

  publishGuildUpdate({ kind: "channel-updated", guildId: guild.id, channel: channelUpdate });
}

runtime.discord.on(Events.ChannelCreate, publishChannel);

runtime.discord.on(Events.ChannelDelete, (channel) => {
  if (channel.isDMBased()) return;
  const { guild } = channel;
  if (!guild?.id) return;

  publishGuildUpdate({ kind: "channel-deleted", guildId: guild.id, channelId: channel.id });
});

runtime.discord.on(Events.ChannelUpdate, (_previous, channel) => publishChannel(channel));

runtime.discord.on(Events.GuildMemberUpdate, (oldMember, newMember) => {
  const { guild } = newMember;
  if (!guild) return;
  if (newMember.id !== runtime.discord.user.id) return;

  if (oldMember.roles.cache.equals(newMember.roles.cache)) return;

  const clientPosition = guild.members.me?.roles.highest.position ?? 0;
  publishGuildUpdate({ kind: "client-position-updated", guildId: guild.id, clientPosition });
});
}
