import { replaceKeys } from "@functions/javascript/utils";
import inviteModel, { IInvite } from "@schemas/lutex/server/server_invites.schema";
import { IWelcomerTextInformation } from "@schemas/lutex/server/server_welcomer.schema";
import { IWelcomerInformation } from "@schemas/lutex/server/server_welcomer_image.schema";
import { welcomerImageCanvas } from "@canvas/welcomer_image";
import { AttachmentBuilder, GuildMember } from "discord.js";

export default async function handleWelcomerTextAndImage({ text, image, member, inviteInfo }: { text?: IWelcomerTextInformation, image?: IWelcomerInformation, member: GuildMember, inviteInfo: Partial<{ type: "unknown" | "normal" | "self" | "vanity" | "fake", invite: IInvite | null }> }) {
    try {
        const { guild } = member;
        if (!guild) return;

        if (!text && !image) return;

        const vars: Record<string, any> = {
            "member": `${member}`,
            "memberName": `${member.user?.globalName ?? ""}`,
            "memberUsername": `${member.user.username}`,
            "memberId": `${member.id}`,
            "memberCreated": `${Math.floor(member.user.createdTimestamp / 1000)}`,
            "guild": `${guild.name}`,
            "guildCount": `${guild.memberCount}`
        };

        if (inviteInfo.type !== "unknown") {
            try {
                const invite = inviteInfo.invite;
                if (invite) {
                    vars.inviterCode = invite.code;
                    vars.inviteCode = invite.code;
                    const inviter = await guild.members.fetch(inviteInfo.invite?.inviterId ?? "");
                    if (inviter) {
                        vars.inviter = `${inviter}`;
                        vars.inviterName = `${inviter.user.globalName}`;
                        vars.inviterUsername = `${inviter.user.username}`;
                        vars.inviterId = `${inviter.user.id}`;
                        vars.inviterCreated = `${Math.floor(inviter.user.createdTimestamp / 1000)}`;
                        vars.inviterJoined = `${Math.floor(inviter?.joinedTimestamp ?? 0 / 1000)}`;

                        let data = await inviteModel.find({ guildId: guild.id, userId: inviter.id });
                        let totalJoined = data.reduce((sum, item) => sum + item.joinedMembers.length, 0);
                        let totalLeaves = data.reduce((sum, item) => sum + item.leftMembers.length, 0);
                        let fake = data.reduce((sum, item) => sum + item.fakeMembers.length, 0);
                        if (totalJoined === 0) fake = 0;

                        vars.fakeInvites = fake;
                        vars.leaves = totalLeaves;
                        vars.invites = totalJoined - totalLeaves;
                    }
                }
            } catch (err) {
                console.log(err);
            }
        }

        const msg = text
            ? replaceKeys(member.user.bot ? text.bot : text[(inviteInfo.type === "fake" ? "normal" : inviteInfo.type) ?? "unknown"], vars)
            : null;

        let attachment: AttachmentBuilder | null = null;
        if (image) {
            let textsArray = Array.isArray(image.toObject().canvas.texts)
                ? image.toObject().canvas.texts
                : Object.values(image.toObject().canvas.texts);

            textsArray = textsArray.map((elem: any) => {
                return {
                    ...elem,
                    text: replaceKeys(elem.text, vars)
                }
            })
            const newCanvasData = {
                ...image.toObject().canvas,
                texts: textsArray
            };
            const canvas = await welcomerImageCanvas(
                newCanvasData,
                member.displayAvatarURL({ size: 2048, extension: "webp" }),
                guild.iconURL({ size: 2048, extension: "webp" }) ?? undefined
            );
            attachment = new AttachmentBuilder(canvas, { name: `${member.id}.png` });
        }

        const welcomerChannel = guild.channels.cache.get(text?.channel ?? "");
        const sendingTypeOfImage = image ? image.type : 3;

        if (text && (sendingTypeOfImage === 3 || !image) && welcomerChannel?.isSendable() && msg) {
            await welcomerChannel.send({ content: msg });
        }

        if (image && welcomerChannel?.isSendable()) {
            switch (sendingTypeOfImage) {
                case 1: {
                    await welcomerChannel.send({
                        files: [attachment!],
                        content: msg ?? ""
                    });
                    break;
                }
                case 2: {
                    await welcomerChannel.send({ files: [attachment!] });
                    if (text && msg) await welcomerChannel.send({ content: msg });
                    break;
                }
            }
        }
        if (image && sendingTypeOfImage === 3) {
            const imageChannel = guild.channels.cache.get(image.channel);
            if (imageChannel?.isSendable()) await imageChannel.send({ files: [attachment!] });
        }
    } catch (err) {
        console.log(err)
    }
}
