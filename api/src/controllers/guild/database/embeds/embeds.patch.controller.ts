import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";
import EmbedModel from "@schemas/lutex/server/messages/embeds.schema";
import { Request, Response } from "express";
import { embedBodySchema } from "../../../../validation/requestSchemas";
import { parseRequestData } from "../../../../validation/requestValidation";

export const EmbedPatchController = async (req: Request<{ guildId: string }>, res: Response) => {
    try {
        const user = req.session.user;
        if (!user) {
            return res.status(401).json({ errors: "you are not authorized" });
        }

        const { guildId } = req.params;
        const { access } = await getGuildDashboardAccess({
            guildId,
            page: "embeds",
            memberId: user.id,
        });
        if (access < 2) {
            return res.status(403).json({ errors: "you are not allowed" });
        }

        const request = parseRequestData(embedBodySchema, req.body, res);
        if (!request) return;
        const { embed } = request;

        if (embed.id) {
            const existingEmbed = await EmbedModel.findOne({ guildId, id: embed.id });
            if (!existingEmbed) {
                return res.status(404).json({ ok: false, errors: "unknown embed" });
            }

            existingEmbed.set(embed);
            await existingEmbed.save();
            return res.status(200).json({
                ok: true,
                message: "embed updated successfully",
                embed: existingEmbed,
            });
        }

        const createdEmbed = await EmbedModel.create({ ...embed, guildId });
        return res.status(200).json({
            ok: true,
            message: "Embed created successfully",
            embed: createdEmbed.toObject(),
        });
    } catch {
        return res.status(500).json({
            ok: false,
            errors: "an unknown error occured",
        });
    }
};
