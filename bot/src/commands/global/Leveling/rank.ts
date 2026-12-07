import drawRankCard from "@canvas/rank";
import config from "@config";
import GetLevelInformationFromXp from "@functions/javascript/leveling_functions/leveling_functions";
import translate from "@functions/javascript/translations/translate";
import type { CommandContext } from "@classes/commands/commandContext";
import GlobalCommandsConfig from "@interfaces/globalCommandsConfig";
import ServerMembersXpModel from "@schemas/lutex/server/messages/members_xp.schema";
import LevelingModel from "@schemas/lutex/server/server_levels.schema";
import { ApplicationCommandOptionType, AttachmentBuilder } from "discord.js";

export const runner = {
    config: {
        name: "rank",
        description: "view your or others server rank",
        type: 1,
        usages: ["/rank", "/rank [member]"],
        examples: ["/rank", "/rank @youseif"],
    },
    options: [
        {
            name: "user",
            description: "the user to view their rank",
            type: ApplicationCommandOptionType.User,
            required: false
        }
    ],
    category: "leveling",
    plugin: "leveling",
    permissions: [],
    cooldown: "20s",
    ephemeralReply: false,
    autoReply: true,
    run: async function ({ guild, member: callerMember, args, language, deleteAfter, reply }: CommandContext) {
        if (!guild) return;
        try {
            const member = (await args.getMember("user")) ?? callerMember;
            if (!member) return;
            if (member.user.bot) {
                return reply({ content: translate({ to: language, key: "commands.leveling.rank.nobots" }) });
            }

            const leveling = await LevelingModel.findOne({ guildId: guild.id }, "text.levels voice.levels").lean();
            const textLevels = leveling?.text?.levels ?? [];
            const voiceLevels = leveling?.voice?.levels ?? [];
            const userXp = await ServerMembersXpModel.findOne({ guildId: guild.id, user: member.id }, "text voice").lean();

            const textData = GetLevelInformationFromXp({ xp: userXp?.text ?? 0, levels: textLevels });
            const voiceData = GetLevelInformationFromXp({ xp: userXp?.voice ?? 0, levels: voiceLevels });
            const [userTextRank, userVoiceRank] = userXp
                ? await Promise.all([
                    ServerMembersXpModel.countDocuments({ guildId: guild.id, text: { $gt: userXp.text ?? 0 } }),
                    ServerMembersXpModel.countDocuments({ guildId: guild.id, voice: { $gt: userXp.voice ?? 0 } }),
                ]).then(([text, voice]) => [text + 1, voice + 1])
                : [0, 0];

            let guildImage: string | undefined;
            try {
                guildImage = guild.iconURL({ size: 2048, extension: "webp" }) ?? undefined;
            } catch {
                guildImage = undefined;
            }

            const profileImage = await drawRankCard({
                background: `${config.utilities.cdn}/r/0`,
                userImage: member.user.displayAvatarURL({ size: 2048, extension: "webp" }),
                username: member.user.globalName ?? member.user.username,
                guildImage,
                guildName: guild.name,
                textLevelCurrentXP: textData?.xp ?? 0,
                textLevelTotalXP: textData?.nextLevel?.xp ?? 0,
                textLevel: textData?.level ?? 0,
                textTotalXP: userXp?.text ?? 0,
                textRank: userTextRank,
                voiceLevelCurrentXP: voiceData?.xp ?? 0,
                voiceLevelTotalXP: voiceData?.nextLevel?.xp ?? 0,
                voiceLevel: voiceData?.level ?? 0,
                voiceTotalXP: userXp?.voice ?? 0,
                voiceRank: userVoiceRank,
                language,
            });

            if (!profileImage) {
                return reply({ content: translate({ to: language, key: "commands.leveling.rank.error" }) });
            }

            const sentMessage = await reply({
                files: [new AttachmentBuilder(profileImage, { name: `${member.id}.png` })],
            });
            if (deleteAfter && sentMessage) {
                setTimeout(() => {
                    if (sentMessage.deletable) sentMessage.delete().catch(() => {});
                }, deleteAfter * 1000 + 100);
            }
        } catch (err) {
            console.log(err);
        }
    }
} as GlobalCommandsConfig;
