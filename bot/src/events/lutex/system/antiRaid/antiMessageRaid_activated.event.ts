import type { BotRuntime } from "@classes/custom/botRuntime";
import ms from "@functions/javascript/time_functions/ms";
import { setUTimeout } from "@functions/javascript/time_functions/unlimitedTimeout";
import translate from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import { LutexEventsConfig } from "@interfaces/LutexEvents";
import AntiRaidModel from "@schemas/lutex/server/server_raid.schema";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import { BanUser } from "@controllers/utilities/member_ban.handler";
import memberMuteHandler from "@controllers/utilities/member_mute.handler";
import { Channel, GuildMember, TextChannel } from "discord.js";

export default {
    event: "MessageRaidActivated",
    target: "internal",
    run: eventHandler
} as LutexEventsConfig;

async function eventHandler(runtime: BotRuntime, guildId, channelId, users) {
    try {
        const serverSettings = await ServersSchema.findOne({ guildId: guildId });
        const lang = serverSettings?.language || "en";

        const raidDate = Date.now();
        const guildRaidSettings = await AntiRaidModel.findOne({ guildId: guildId, "messageSpam.enabled": true });
        if (!guildRaidSettings) return;
        const raidSettings = guildRaidSettings.messageSpam.settings;

        const guild = runtime.discord.guilds.cache.get(guildId);
        if (!guild) return;

        const channel = guild.channels.cache.get(channelId) as Channel;
        if (!channel) return;

        if (guildRaidSettings.messageSpam.message.channel) {
            const logChannel = guild.channels.cache.get(guildRaidSettings.messageSpam.message.channel) as TextChannel;
            if (!logChannel) return;
            try {
                await logChannel.send({
                    content: guildRaidSettings.messageSpam.message.start
                        .split("[count]").join(users.length.toString())
                        .split("[channel]").join(`${channel}`)
                        .split("[raidStarted]").join(`${Math.floor(raidDate / 1000)}`)
                });
            } catch (err) {
                console.log(err);
            }
        }

        if (raidSettings.lockChannel.enabled) {
            try {
                await (channel as TextChannel).permissionOverwrites.edit(guild.roles.everyone, {
                    SendMessages: false,
                }).catch(() => { });
            } catch {}

            const duration = ms(raidSettings.lockChannel.duration.split("_").join(""));

            await (channel as TextChannel).send({
                content: translate({ to: lang as AvailableLanguages, key: "anti-raid.message.channel-locked" })
                    +
                    "\n"
                    +
                    translate({ to: lang as AvailableLanguages, key: "anti-raid.message.channel-locked-duration" }).split("[duration]").join(`<t:${Math.floor((Date.now() + duration) / 1000)}:R>`)
            }).catch(() => { });

            setUTimeout(async () => {
            try {
                await (channel as TextChannel).permissionOverwrites.edit(guild.roles.everyone, {
                    SendMessages: null,
                }).catch(() => { });
            } catch {}
                await (channel as TextChannel).send({
                    content: translate({ to: lang as AvailableLanguages, key: "anti-raid.message.channel-unlocked" })
                }).catch(() => { });
            }, duration);
        }

        const punishmentType = raidSettings.action;
        const punishmentTime = ms(raidSettings.actionDuration.split("_").join(""));
        const members: GuildMember[] = [];
        let actions = 0;

        const punishmentPromises = users.map(async (user) => {
            try {
                const member = await guild.members.fetch(user.id);
                if (!member) return;

                if (members.find(m => m.id === member.id)) return;
                members.push(member);

                if (punishmentType === "kick") {
                    await member.kick("Join raid");
                    actions++;
                } else if (punishmentType === "ban") {
                    const banned = await BanUser(runtime, { member, time: punishmentTime, reason: "Join raid", message_time: 0 });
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
                    const timeoutTime = Math.max(1000, Math.min(punishmentTime, 28 * 24 * 60 * 60 * 1000));
                    await member.timeout(timeoutTime, "Join raid");
                    actions++;
                }
            } catch (err) {
                console.log(err);
            }
        });

        await Promise.all(punishmentPromises);

        runtime.events.emitEvent("MessageRaidDeactivated", guildId, members, raidDate, guildRaidSettings, guild, actions, channel);

    } catch (err) {
        console.log(err);
    }
}
