import { getUserDiscordInformation } from "@functions/discordUsers/getDiscordUserData";
import { Request } from "express";
import { DiscordUserInterface } from "@interfaces/discord/AuthUser";

interface DataInterface {
    access_token: string;
    refresh_token: string;
    scope: string;
}

interface FunctionInterface {
    data: DataInterface;
    req: Request;
}

export async function setUserSession({ data, req }: FunctionInterface): Promise<{ ok: boolean, session: DiscordUserInterface | null }> {
    const { ok, user } = await getUserDiscordInformation({ access_token: data.access_token });

    if (!ok || !user?.id) return { ok: false, session: null };
    const imageLink = user.avatar === null ? null : `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.webp`
    const sessionData = { ...user, access_token: data.access_token, refresh_token: data.refresh_token, image_url: imageLink };
    req.session.user = sessionData;
    return { ok: true, session: sessionData };
}