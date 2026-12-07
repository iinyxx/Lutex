import config from "@config";
import axios from "axios";


interface AuthUserFunctionInterface {
    code: string,
}

export async function AuthUser({ code }: AuthUserFunctionInterface): Promise<{ ok: boolean, data: any }> {
    try {
        const params = new URLSearchParams({
            client_id: config.oauth2.client_id || "",
            client_secret: config.oauth2.secret || "",
            grant_type: 'authorization_code',
            code,
            redirect_uri: config.oauth2.redirect_uri
        });
        const response = await axios.post(
            'https://discord.com/api/oauth2/token',
            params,
        );
        return {
            ok: true,
            data: response.data
        };
    } catch (err) {
        return {
            ok: false,
            data: null
        };
    }
}



export async function refreshToken({ refresh_token }: { refresh_token: string; }): Promise<{ ok: boolean, data: any }> {
    try {
        const params = new URLSearchParams({
            client_id: config.oauth2.client_id || "",
            client_secret: config.oauth2.secret || "",
            grant_type: 'refresh_token',
            refresh_token,
        });
        const response = await axios.post(
            'https://discord.com/api/oauth2/token',
            params,
        );
        return {
            ok: true,
            data: response.data
        };
    } catch (err) {
        return {
            ok: false,
            data: null
        };
    }
}