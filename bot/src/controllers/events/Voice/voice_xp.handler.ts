import type { BotRuntime } from "@classes/custom/botRuntime";
import type { VoiceState } from "discord.js";

export default function handleVoiceXP(
  runtime: BotRuntime,
  oldState: VoiceState,
  newState: VoiceState,
) {
  const guild = newState.guild ?? oldState.guild;
  if (!guild) return;

  const userId = newState.id || oldState.id;
  const member = newState.member ?? oldState.member;
  const channelId = newState.channelId;

  if (!channelId || !member) {
    runtime.services.voiceXp.removeUser(userId, guild.id);
    return;
  }

  if (member.user.bot) {
    runtime.services.voiceXp.removeUser(userId, guild.id);
    return;
  }

  const eligible =
    !newState.selfMute &&
    !newState.selfDeaf &&
    !newState.serverMute &&
    !newState.serverDeaf &&
    !newState.suppress;

  runtime.services.voiceXp.addUser(userId, guild.id, channelId, eligible);
}
