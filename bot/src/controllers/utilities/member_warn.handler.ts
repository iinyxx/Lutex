import translate from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import ServerWarningsModel from "@schemas/lutex/server/actions/warnings.schema";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import { EmbedBuilder, Guild, User } from "discord.js";

export default async function warnUser({ from, to, reason, guild }: { from: User, to: User, reason: string, guild: Guild }): Promise<boolean> {
    try {
        const toDm = await to.createDM()
        if (!toDm) return false;

        const serverLanguage = await ServersSchema.findOne({ serverId: guild.id })
        const lang = serverLanguage?.language as AvailableLanguages ?? "en"

        const embed = new EmbedBuilder()
            .setAuthor({
                name: `${from?.globalName ?? from.username}`,
                iconURL: from.displayAvatarURL() ?? undefined
            })
            .addFields(
                {
                    name: `${translate({ to: lang, key: "utilities.warning.issuer" })}`,
                    value: from.username,
                    inline: true,
                },
                {
                    name: `${translate({ to: lang, key: "utilities.warning.date" })}`,
                    value: `<t:${Math.floor(Date.now() / 1000)}>`,
                    inline: true,
                },
                {
                    name: `${translate({ to: lang, key: "utilities.warning.reason" })}`,
                    value: `${reason}`,
                }
            )
            .setThumbnail(guild.iconURL())
            .setTimestamp()

        await toDm.send({
            content: translate({ to: lang, key: "utilities.warning.content" }).split("[user]").join(`${to}`),
            embeds: [embed]
        }).catch(() => { })

        await ServerWarningsModel.create({
            from: from.id,
            to: to.id,
            guild: guild.id,
            reason: reason
        })

        return true;
    } catch (err) {
        return false;
    }
}