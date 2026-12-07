import config from "@config";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import inviteModel from "@schemas/lutex/server/server_invites.schema";
import { ApplicationCommandOptionType, EmbedBuilder } from "discord.js";

export const runner = {
    config: {
        name: "invites",
        description: "View total invites for member or guild",
        type: 1,
        usages: ["/invites", "/invites [member]"],
        examples: ["/invites", "/invites @youseif"],
    },
    options: [
        {
            name: "member",
            description: "Member to get his invites information",
            required: false,
            type: ApplicationCommandOptionType.User,
        }
    ],
    category: "",
    plugin: null,
    permissions: [],
    cooldown: "5s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ guild, member, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild || !member) return;
        try {
            const target = await args.getMember("member");
            let embed: EmbedBuilder;
            if (target) {
                    const data = await inviteModel.find({ guildId: guild.id, userId: target.user.id })

                    let totalJoined = data.reduce((sum, item) => sum + item.joinedMembers.length, 0);
                    let totalLeaves = data.reduce((sum, item) => sum + item.leftMembers.length, 0);
                    let fake = data.reduce((sum, item) => sum + item.fakeMembers.length, 0);
                    if (totalJoined === 0) fake = 0

                    embed = new EmbedBuilder()
                        .setTitle(translate({ to: language, key: "commands.general.invites.title" }))
                        .setDescription(`- ${translate({ to: language, key: "commands.general.invites.joined" })}: ${totalJoined}\n- ${translate({ to: language, key: "commands.general.invites.left" })}: ${totalLeaves}\n- ${translate({ to: language, key: "commands.general.invites.fake" })}: ${fake}\n${translate({ to: language, key: "commands.general.invites.total" }).split("[guild]").join(guild.name).split("[user]").join(`${target.user.globalName ?? target.user.username}`)}: ${totalJoined - totalLeaves}`)
                        .setColor(config.defaultEmbedColor)
                        .setTimestamp()
                        .setThumbnail(guild.iconURL({ size: 2048 }))
                        .setAuthor({
                            name: target.user.globalName ?? target.user.username,
                            iconURL: target.user.displayAvatarURL({ size: 2048 }) ?? null
                        });

                } else {
                    const data = await inviteModel.find({ guildId: guild.id })

                    let totalJoined = data.reduce((sum, item) => sum + item.joinedMembers.length, 0);
                    let totalLeaves = data.reduce((sum, item) => sum + item.leftMembers.length, 0);
                    let fake = data.reduce((sum, item) => sum + item.fakeMembers.length, 0);
                    if (totalJoined === 0) fake = 0

                    embed = new EmbedBuilder()
                        .setTitle(translate({ to: language, key: "commands.general.invites.title" }) + guild.name)
                        .setDescription(`- ${translate({ to: language, key: "commands.general.invites.joined" })}: ${totalJoined}\n- ${translate({ to: language, key: "commands.general.invites.left" })}: ${totalLeaves}\n- ${translate({ to: language, key: "commands.general.invites.fake" })}: ${fake}\n${translate({ to: language, key: "commands.general.invites.total1" }).split("[guild]").join(guild.name)}: ${totalJoined - totalLeaves}`)
                        .setColor(config.defaultEmbedColor)
                        .setTimestamp()
                        .setThumbnail(guild.iconURL({ size: 2048 }));

                }

            const sentMessage = await reply({ embeds: [embed] });
            if (deleteAfter && sentMessage) {
                setTimeout(() => {
                    if (sentMessage.deletable) sentMessage.delete().catch(() => {});
                }, deleteAfter * 1000 + 100);
            }
            return;
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
