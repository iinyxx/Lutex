import type { BotRuntime } from "@classes/custom/botRuntime";
import calculateCooldown from "@functions/javascript/automod/cooldown";
import ms from "@functions/javascript/time_functions/ms";
import translate from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import AutoModSchema from "@schemas/lutex/server/server_automod.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import { GuildMember, TextChannel } from "discord.js";

export function ChannelMessagesReset(runtime: BotRuntime) {
    runtime.services.channelSpeed.removeOlderThanTime(ms("1m"))
}


export async function AutomodChannelsSpeedAdd({ runtime, guild, channel, member }: { runtime: BotRuntime, guild: string, channel: string, member: GuildMember }) {

    const pluginEnabled = await PluginsSchema.findOne({ guildId: guild, name: "automod", enabled: true })
    if (!pluginEnabled) return;

    const serverAutomod = await AutoModSchema.findOne({ guildId: guild, "spam.enabled": true })
    if (!serverAutomod) return;


    const spamMod = serverAutomod.spam

    const roles = member.roles

    if (spamMod.targets.roles.length > 0) {
        if (spamMod.targets.rolesState === "disabled") {
            const hasRole = spamMod.targets.roles.some((role) => roles.cache.has(role));
            if (!hasRole) return;
        } else {
            const hasRole = spamMod.targets.roles.some((role) => roles.cache.has(role));
            if (hasRole) return;
        }
    }

    if (spamMod.targets.channel.length > 0) {
        if (spamMod.targets.channelsState === "disabled") {
            if (!spamMod.targets.channel.includes(channel)) return;
        } else {
            if (spamMod.targets.channel.includes(channel)) return;
        }
    }

    runtime.services.channelSpeed.addChannel(channel, guild)
}


export async function AdjustChannelSpeed(runtime: BotRuntime, guild: string, channel: string) {

    try {

        const pluginEnabled = await PluginsSchema.findOne({ guildId: guild, name: "automod", enabled: true })
        if (!pluginEnabled) return;

        const serverAutomod = await AutoModSchema.findOne({ guildId: guild, "spam.enabled": true })
        if (!serverAutomod) return;


        const spamMod = serverAutomod.spam

        if (spamMod.targets.channel.length > 0) {
            if (spamMod.targets.channelsState === "disabled") {
                if (!spamMod.targets.channel.includes(channel)) return;
            } else {
                if (spamMod.targets.channel.includes(channel)) return;
            }
        }

        const guildMessages = runtime.services.channelSpeed.getChannel(guild, channel)
        if (!guildMessages) return;

        const newCooldown = calculateCooldown(guildMessages.messages.length, spamMod.speed)
        const oldCooldown = guildMessages.lastMinuteCooldown

        if (newCooldown === oldCooldown) return;

        if ((Date.now() - guildMessages.lastUpdated) < ms("10s")) return;

        const guildFetched = runtime.discord.guilds.cache.get(guild)
        if (!guildFetched) return;

        const channelCached = guildFetched.channels.cache.get(channel)
        if (!channelCached) return

        await (channelCached as TextChannel).setRateLimitPerUser(newCooldown, "Auto mod spam handler")
        runtime.services.channelSpeed.updateLastCooldown(guild, channel, newCooldown)
        runtime.services.channelSpeed.updateLastUpdated(guild, channel)

        if (spamMod.newcooldown) {

            const serverSettings = await ServersSchema.findOne({ serverId: guild })
            const lang = serverSettings?.language as AvailableLanguages ?? "en"

            await (channelCached as TextChannel).send(translate({ to: lang, key: "automod.spam.new_cooldown" }) + " " + newCooldown + " " + translate({ to: lang, key: "automod.spam.seconds" }))
        }
    } catch (err) {
        console.log(err)
    }
}