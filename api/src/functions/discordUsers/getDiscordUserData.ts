import { DiscordUserInterface } from "@interfaces/discord/AuthUser";
import axios from "axios";

interface UserInformationInterface {
    access_token: string,
}


interface ResponseInterface {
    data: DiscordUserInterface;
    status: number;
}


export async function getUserDiscordInformation({ access_token }: UserInformationInterface): Promise<{ ok: boolean, user: DiscordUserInterface | null }> {
    try {
        const userResponse: ResponseInterface = await axios.get('https://discord.com/api/users/@me', {
            headers: {
                Authorization: `Bearer ${access_token}`
            }
        });
        if (userResponse.status !== 200) return { ok: false, user: null }
        return {
            ok: true,
            user: userResponse.data
        }
    } catch (err) {
        return {
            ok: false, user: null
        }
    }
}