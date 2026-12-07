import { DiscordUserInterface } from '@interfaces/discord/AuthUser';
import 'express-session';

declare module 'express-session' {
    interface SessionData {
        user: DiscordUserInterface
    }
}
