import { Document, Schema, model } from 'mongoose';

interface JoinSettings {
    accountAge: {
        enabled: boolean;
        date: string;
    },
    noUsers: number;
    time: number;
    action: "kick" | "ban" | "mute" | "timeout";
    actionDuration: number;
    disableWelcomer: boolean;
}

interface MessageSettings {
    accountAge: {
        enabled: boolean;
        date: string;
    },
    noMessage: number;
    time: number;
    action: "kick" | "ban" | "mute" | "timeout";
    actionDuration: number;
    lockChannel: {
        enabled: boolean;
        duration: string;
    }
}

interface MessageOptions {
    channel: string;
    start: string;
    end: string;
}

interface JoinSpam {
    settings: JoinSettings;
    message: MessageOptions;
}

interface MessageSpam {
    settings: MessageSettings;
    message: MessageOptions;
}

export interface AntiRaidInterface extends Document {
    guildId: string;
    joinSpam: JoinSpam;
    messageSpam: MessageSpam;
}

const AntiRaidSchema = new Schema<AntiRaidInterface>(
    {
        guildId: { type: String, index: true, default: "" },
        joinSpam: {
            enabled: { type: Boolean, default: false },
            settings: {
                accountAge: {
                    enabled: { type: Boolean, default: false },
                    date: { type: String, default: "3_mo" }
                },
                noUsers: { type: Number, default: 0 },
                time: { type: Number, default: 0 },
                action: { type: String, enum: ["kick", "ban", "mute", "timeout"], default: "" },
                actionDuration: { type: String, default: "3_d" },
                disableWelcomer: { type: Boolean, default: false }
            },
            message: {
                channel: { type: String, default: "" },
                start: { type: String, default: "" },
                end: { type: String, default: "" }
            }
        },
        messageSpam: {
            enabled: { type: Boolean, default: false },
            settings: {
                accountAge: {
                    enabled: { type: Boolean, default: false },
                    date: { type: String, default: "3_mo" }
                },
                noMessage: { type: Number, default: 0 },
                time: { type: Number, default: 0 },
                action: { type: String, enum: ["kick", "ban", "mute", "timeout"], default: "" },
                actionDuration: { type: String, default: "3_d" },
                lockChannel: {
                    enabled: { type: Boolean, default: false },
                    duration: { type: String, default: "20_m" }
                }
            },
            message: {
                channel: { type: String, default: "" },
                start: { type: String, default: "" },
                end: { type: String, default: "" }
            }
        }
    },
    { timestamps: true }
);``

const AntiRaidModel = model<AntiRaidInterface>('anti-raid', AntiRaidSchema);

export default AntiRaidModel;
