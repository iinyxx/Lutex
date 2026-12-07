import mongoose, { Document, Schema } from 'mongoose';

interface ModConfigs {
    messageAction: {
        delete: boolean;
    };
    userAction: {
        warn: boolean;
        punishment: "ban" | "kick" | "timeout" | "mute";
        time: string;
    };
    targets: {
        channel: string[];
        roles: string[];
        rolesState: "enabled" | "disabled";
        channelsState: "enabled" | "disabled";
    };
    enabled: boolean;
}

export interface AutoModInterface extends Document {
    guildId: string;
    nsfw: ModConfigs & {
        level: 1 | 2 | 3 | 4 | 5;
    };
    spam: ModConfigs & {
        autocooldown: boolean;
        newcooldown: boolean;
        speed: "veryslow" | "slow" | "moderate" | "fast" | "veryfast";
    };
    badwords: ModConfigs & {
        words: string[];
    };
    duplicated_text: ModConfigs & {
        nomessages: number;
        time: number;
        minwords: number;
    };
    repeated_message: ModConfigs & {
        nomessages: number;
        time: number;
        minwords: number;
    };
    discord_invites: ModConfigs & {
        allowed: string[];
    };
    links: ModConfigs & {
        allowed: string[];
    };
    spammed_caps: ModConfigs & {
        percentage: number;
        minCharacters: number;
    };
    spammed_emoji: ModConfigs & {
        percentage: number;
        minCharacters: number;
    };
    mass_mention: ModConfigs & {
        nomentions: number;
        role_detection: boolean;
    };
    long_messages: ModConfigs & {
        characters: number;
    };
}

const AutoModModel = new Schema<AutoModInterface>(
    {
        guildId: { type: String, index: true, required: true },
        // nsfw: {
        //     level: { type: Number, enum: [1, 2, 3, 4, 5], required: true },
        //     enabled: { type: Boolean, required: true },
        //     messageAction: {
        //         delete: { type: Boolean, required: true },
        //     },
        //     userAction: {
        //         warn: { type: Boolean, required: true },
        //         punishment: { type: String, enum: ["ban", "kick", "timeout", "mute"], required: true },
        //         time: { type: String }
        //     },
        //     targets: {
        //         channel: { type: [String], required: true },
        //         roles: { type: [String], required: true },
        //         rolesState: { type: String, enum: ["enabled", "disabled"], required: true },
        //         channelsState: { type: String, enum: ["enabled", "disabled"], required: true },
        //     },
        // },
        spam: {
            autocooldown: { type: Boolean, required: true },
            newcooldown: { type: Boolean, required: true },
            speed: { type: String, enum: ["veryslow", "slow", "moderate", "fast", "veryfast"], required: true },
            enabled: { type: Boolean, required: true },
            messageAction: {
                delete: { type: Boolean, required: true },
            },
            userAction: {
                warn: { type: Boolean, required: true },
                punishment: { type: String, enum: ["ban", "kick", "timeout", "mute"], required: true },
                time: { type: String }
            },
            targets: {
                channel: { type: [String], required: true },
                roles: { type: [String], required: true },
                rolesState: { type: String, enum: ["enabled", "disabled"], required: true },
                channelsState: { type: String, enum: ["enabled", "disabled"], required: true },
            },
        },
        badwords: {
            words: { type: [String], required: true },
            enabled: { type: Boolean, required: true },
            messageAction: {
                delete: { type: Boolean, required: true },
            },
            userAction: {
                warn: { type: Boolean, required: true },
                punishment: { type: String, enum: ["ban", "kick", "timeout", "mute"], required: true },
                time: { type: String }
            },
            targets: {
                channel: { type: [String], required: true },
                roles: { type: [String], required: true },
                rolesState: { type: String, enum: ["enabled", "disabled"], required: true },
                channelsState: { type: String, enum: ["enabled", "disabled"], required: true },
            },
        },
        duplicated_text: {
            nomessages: { type: Number, required: true },
            time: { type: Number, required: true },
            minwords: { type: Number, required: true },
            enabled: { type: Boolean, required: true },
            messageAction: {
                delete: { type: Boolean, required: true },
            },
            userAction: {
                warn: { type: Boolean, required: true },
                punishment: { type: String, enum: ["ban", "kick", "timeout", "mute"], required: true },
                time: { type: String }
            },
            targets: {
                channel: { type: [String], required: true },
                roles: { type: [String], required: true },
                rolesState: { type: String, enum: ["enabled", "disabled"], required: true },
                channelsState: { type: String, enum: ["enabled", "disabled"], required: true },
            },
        },
        repeated_message: {
            nomessages: { type: Number, required: true },
            time: { type: Number, required: true },
            minwords: { type: Number, required: true },
            enabled: { type: Boolean, required: true },
            messageAction: {
                delete: { type: Boolean, required: true },
            },
            userAction: {
                warn: { type: Boolean, required: true },
                punishment: { type: String, enum: ["ban", "kick", "timeout", "mute"], required: true },
                time: { type: String }
            },
            targets: {
                channel: { type: [String], required: true },
                roles: { type: [String], required: true },
                rolesState: { type: String, enum: ["enabled", "disabled"], required: true },
                channelsState: { type: String, enum: ["enabled", "disabled"], required: true },
            },
        },
        discord_invites: {
            allowed: { type: [String], required: true },
            enabled: { type: Boolean, required: true },
            messageAction: {
                delete: { type: Boolean, required: true },
            },
            userAction: {
                warn: { type: Boolean, required: true },
                punishment: { type: String, enum: ["ban", "kick", "timeout", "mute"], required: true },
                time: { type: String }
            },
            targets: {
                channel: { type: [String], required: true },
                roles: { type: [String], required: true },
                rolesState: { type: String, enum: ["enabled", "disabled"], required: true },
                channelsState: { type: String, enum: ["enabled", "disabled"], required: true },
            },
        },
        links: {
            allowed: { type: [String], required: true },
            enabled: { type: Boolean, required: true },
            messageAction: {
                delete: { type: Boolean, required: true },
            },
            userAction: {
                warn: { type: Boolean, required: true },
                punishment: { type: String, enum: ["ban", "kick", "timeout", "mute"], required: true },
                time: { type: String }
            },
            targets: {
                channel: { type: [String], required: true },
                roles: { type: [String], required: true },
                rolesState: { type: String, enum: ["enabled", "disabled"], required: true },
                channelsState: { type: String, enum: ["enabled", "disabled"], required: true },
            },
        },
        spammed_caps: {
            percentage: { type: Number, required: true },
            minCharacters: { type: Number, required: true },
            enabled: { type: Boolean, required: true },
            messageAction: {
                delete: { type: Boolean, required: true },
            },
            userAction: {
                warn: { type: Boolean, required: true },
                punishment: { type: String, enum: ["ban", "kick", "timeout", "mute"], required: true },
                time: { type: String }
            },
            targets: {
                channel: { type: [String], required: true },
                roles: { type: [String], required: true },
                rolesState: { type: String, enum: ["enabled", "disabled"], required: true },
                channelsState: { type: String, enum: ["enabled", "disabled"], required: true },
            },
        },
        spammed_emoji: {
            percentage: { type: Number, required: true },
            minCharacters: { type: Number, required: true },
            enabled: { type: Boolean, required: true },
            messageAction: {
                delete: { type: Boolean, required: true },
            },
            userAction: {
                warn: { type: Boolean, required: true },
                punishment: { type: String, enum: ["ban", "kick", "timeout", "mute"], required: true },
                time: { type: String }
            },
            targets: {
                channel: { type: [String], required: true },
                roles: { type: [String], required: true },
                rolesState: { type: String, enum: ["enabled", "disabled"], required: true },
                channelsState: { type: String, enum: ["enabled", "disabled"], required: true },
            },
        },
        mass_mention: {
            nomentions: { type: Number, required: true },
            role_detection: { type: Boolean, required: true },
            enabled: { type: Boolean, required: true },
            messageAction: {
                delete: { type: Boolean, required: true },
            },
            userAction: {
                warn: { type: Boolean, required: true },
                punishment: { type: String, enum: ["ban", "kick", "timeout", "mute"], required: true },
                time: { type: String }
            },
            targets: {
                channel: { type: [String], required: true },
                roles: { type: [String], required: true },
                rolesState: { type: String, enum: ["enabled", "disabled"], required: true },
                channelsState: { type: String, enum: ["enabled", "disabled"], required: true },
            },
        },
        long_messages: {
            enabled: { type: Boolean, required: true },
            characters: { type: Number, required: true },
            messageAction: {
                delete: { type: Boolean, required: true },
            },
            userAction: {
                warn: { type: Boolean, required: true },
                punishment: { type: String, enum: ["ban", "kick", "timeout", "mute"], required: true },
                time: { type: String }
            },
            targets: {
                channel: { type: [String], required: true },
                roles: { type: [String], required: true },
                rolesState: { type: String, enum: ["enabled", "disabled"], required: true },
                channelsState: { type: String, enum: ["enabled", "disabled"], required: true },
            },
        },
    },
    { timestamps: true }
);

const AutoModSchema = mongoose.model<AutoModInterface>('automod', AutoModModel);
export default AutoModSchema;