import { ProtectionPunishment } from "@schemas/lutex/server/server_protection.schema";
import { BanUser } from "@controllers/utilities/member_ban.handler";
import { GuildMember, PermissionFlagsBits } from "discord.js";
import type { BotRuntime } from "@classes/custom/botRuntime";

interface Function {
  punishment: ProtectionPunishment;
  member: GuildMember;
  time: number;
  reason: string;
}

export default async function PunishUser(runtime: BotRuntime, {
  punishment,
  member,
  time,
  reason,
}: Function): Promise<boolean> {
  try {
    if (punishment === "ban") {
      const banned = await BanUser(runtime, {
        member: member,
        time,
        message_time: 0,
        reason,
      });
      return banned;
    } else if (punishment === "kick") {
      try {
        await member.kick();
        return true;
      } catch {
        return false;
      }
    } else if (punishment === "roles") {
      try {
        await member.roles.set([]);
        return false;
      } catch {
        return false;
      }
    } else if (punishment === "admin_roles") {
      try {
        const nonAdminRoles = member.roles.cache.filter(
          (role) => !role.permissions.has(PermissionFlagsBits.Administrator)
        );
        await member.roles.set(nonAdminRoles);
        return true;
      } catch {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}
