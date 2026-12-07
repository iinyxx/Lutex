import type { BotRuntime } from "@classes/custom/botRuntime";
import ms from "@functions/javascript/time_functions/ms";
import translate from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import ProtectionUsageModel from "@schemas/lutex/server/protection_usage.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import ProtectionModel from "@schemas/lutex/server/server_protection.schema";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import { Message, TextChannel } from "discord.js";
import PunishUser from "../punish_user";

export default async function handleEveryoneProtection(runtime: BotRuntime, { message }: { message: Message }) {
    const { member, guild } = message
    if (!member || !guild) return;
    if (!message.mentions.everyone) return;

    const pluginEnabled = await PluginsSchema.findOne({ guildId: guild.id, name: "protection", enabled: true });
    if (!pluginEnabled) return;

    if (member.id === guild.ownerId || member.roles.highest.position > (guild.members.me?.roles.highest.position ?? 0) || runtime.discord.user?.id === member.id) return;

    const serverSettings = await ServersSchema.findOne({ serverId: guild.id });
    const lang = serverSettings?.language as AvailableLanguages ?? "en";

    const executorRoles = member.roles.cache.map(role => role.id);

    const ProtectionSchema = await ProtectionModel.findOne({ guildId: guild.id, type: "mention_everyone", enabled: true });
    if (!ProtectionSchema) return;


    const hasWhitelistRole = executorRoles.some(role => ProtectionSchema.whitelist.includes(role));
    if (hasWhitelistRole) return;


    let userUsage = await ProtectionUsageModel.find({ guildId: guild.id, user: member.user.id, type: "mention_everyone" });
    const createdUsage = await ProtectionUsageModel.create({
        guildId: guild.id,
        user: member.user.id,
        type: "mention_everyone"
    });
    userUsage.push(createdUsage);

    const [limitingNumber, limitingUnit] = ProtectionSchema.limitTime.split("_");
    const timeBeforeDate = Date.now() - ms(`${limitingNumber}${limitingUnit}`);
    if (ProtectionSchema.limiting) {
        userUsage = userUsage.filter(usage => usage.date >= timeBeforeDate);
    }

    const logChannel = guild.channels.cache.get(ProtectionSchema.channel);
    if (ProtectionSchema.limit > userUsage.length) {
        if (!logChannel) return;

        try {
            (logChannel as TextChannel).send({
                content: `> ` + translate({
                    to: lang,
                    key: `protection.global.usage.still`
                })
                    .replace("[user]", `${member}`)
                    .replace("[type]", "mention_everyone")
                    .replace("[limit]", `${userUsage.length}`)
                    .replace("[usage]", (`${ProtectionSchema.limit - userUsage.length}`))
            });
        } catch (err) { console.log(err) }
        return;
    }

    const { punishment, limitTime, recover } = ProtectionSchema;
    let time = 0

    if (limitTime) {
        const [limitingNumber, limitingUnit] = limitTime.split("_");
        time = ms(`${limitingNumber}${limitingUnit}`)
    }
    let defaultContent = translate({ to: lang, key: "protection.global.usage.exceeded" }).split("[user]").join(`${member}`).split("[type]").join("role_create")

    const punished = await PunishUser(runtime, { member, punishment: punishment[0], time, reason: translate({ to: lang, key: "protection.role_create.reason" }) })

    defaultContent += `\n${punished === true ? ":white_check_mark:" : ":x:"} ${translate({ to: lang, key: "protection.global.usage.punished" }).split("[user]").join(`${member.user.globalName ?? member.user.username}`)}`

    if (recover === true) {
        try {
            await message.delete()
            defaultContent += `\n:white_check_mark: ${translate({ to: lang, key: "protection.global.usage.recovered" })}`
        } catch (err) {
            defaultContent += `\n:x: ${translate({ to: lang, key: "protection.global.usage.recovered" })}`
        }
    }

    if (logChannel) {
        return (logChannel as TextChannel).send({
            content: `> ` + defaultContent
        })
    }
    return;
}
