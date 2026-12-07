type Permission = {
    name: PermissionNames;
    bit: bigint;
};

type PermissionNames =
    | "CREATE_INSTANT_INVITE"
    | "KICK_MEMBERS"
    | "BAN_MEMBERS"
    | "ADMINISTRATOR"
    | "MANAGE_CHANNELS"
    | "MANAGE_GUILD"
    | "ADD_REACTIONS"
    | "VIEW_AUDIT_LOG"
    | "PRIORITY_SPEAKER"
    | "STREAM"
    | "VIEW_CHANNEL"
    | "SEND_MESSAGES"
    | "SEND_TTS_MESSAGES"
    | "MANAGE_MESSAGES"
    | "EMBED_LINKS"
    | "ATTACH_FILES"
    | "READ_MESSAGE_HISTORY"
    | "MENTION_EVERYONE"
    | "USE_EXTERNAL_EMOJIS"
    | "VIEW_GUILD_INSIGHTS"
    | "CONNECT"
    | "SPEAK"
    | "MUTE_MEMBERS"
    | "DEAFEN_MEMBERS"
    | "MOVE_MEMBERS"
    | "USE_VAD"
    | "CHANGE_NICKNAME"
    | "MANAGE_NICKNAMES"
    | "MANAGE_ROLES"
    | "MANAGE_WEBHOOKS"
    | "MANAGE_GUILD_EXPRESSIONS"
    | "USE_APPLICATION_COMMANDS"
    | "REQUEST_TO_SPEAK"
    | "MANAGE_EVENTS"
    | "MANAGE_THREADS"
    | "CREATE_PUBLIC_THREADS"
    | "CREATE_PRIVATE_THREADS"
    | "USE_EXTERNAL_STICKERS"
    | "SEND_MESSAGES_IN_THREADS"
    | "USE_EMBEDDED_ACTIVITIES"
    | "MODERATE_MEMBERS"
    | "VIEW_CREATOR_MONETIZATION_ANALYTICS"
    | "USE_SOUNDBOARD"
    | "CREATE_GUILD_EXPRESSIONS"
    | "CREATE_EVENTS"
    | "USE_EXTERNAL_SOUNDS"
    | "SEND_VOICE_MESSAGES"
    | "SEND_POLLS"
    | "USE_EXTERNAL_APPS";

const permissions: Permission[] = [
    { name: "CREATE_INSTANT_INVITE", bit: BigInt("0x0000000000000001") },
    { name: "KICK_MEMBERS", bit: BigInt("0x0000000000000002") },
    { name: "BAN_MEMBERS", bit: BigInt("0x0000000000000004") },
    { name: "ADMINISTRATOR", bit: BigInt("0x0000000000000008") },
    { name: "MANAGE_CHANNELS", bit: BigInt("0x0000000000000010") },
    { name: "MANAGE_GUILD", bit: BigInt("0x0000000000000020") },
    { name: "ADD_REACTIONS", bit: BigInt("0x0000000000000040") },
    { name: "VIEW_AUDIT_LOG", bit: BigInt("0x0000000000000080") },
    { name: "PRIORITY_SPEAKER", bit: BigInt("0x0000000000000100") },
    { name: "STREAM", bit: BigInt("0x0000000000000200") },
    { name: "VIEW_CHANNEL", bit: BigInt("0x0000000000000400") },
    { name: "SEND_MESSAGES", bit: BigInt("0x0000000000000800") },
    { name: "SEND_TTS_MESSAGES", bit: BigInt("0x0000000000001000") },
    { name: "MANAGE_MESSAGES", bit: BigInt("0x0000000000002000") },
    { name: "EMBED_LINKS", bit: BigInt("0x0000000000004000") },
    { name: "ATTACH_FILES", bit: BigInt("0x0000000000008000") },
    { name: "READ_MESSAGE_HISTORY", bit: BigInt("0x0000000000010000") },
    { name: "MENTION_EVERYONE", bit: BigInt("0x0000000000020000") },
    { name: "USE_EXTERNAL_EMOJIS", bit: BigInt("0x0000000000040000") },
    { name: "VIEW_GUILD_INSIGHTS", bit: BigInt("0x0000000000080000") },
    { name: "CONNECT", bit: BigInt("0x0000000000100000") },
    { name: "SPEAK", bit: BigInt("0x0000000000200000") },
    { name: "MUTE_MEMBERS", bit: BigInt("0x0000000000400000") },
    { name: "DEAFEN_MEMBERS", bit: BigInt("0x0000000000800000") },
    { name: "MOVE_MEMBERS", bit: BigInt("0x0000000001000000") },
    { name: "USE_VAD", bit: BigInt("0x0000000002000000") },
    { name: "CHANGE_NICKNAME", bit: BigInt("0x0000000004000000") },
    { name: "MANAGE_NICKNAMES", bit: BigInt("0x0000000008000000") },
    { name: "MANAGE_ROLES", bit: BigInt("0x0000000010000000") },
    { name: "MANAGE_WEBHOOKS", bit: BigInt("0x0000000020000000") },
    { name: "MANAGE_GUILD_EXPRESSIONS", bit: BigInt("0x0000000040000000") },
    { name: "USE_APPLICATION_COMMANDS", bit: BigInt("0x0000000080000000") },
    { name: "REQUEST_TO_SPEAK", bit: BigInt("0x0000000100000000") },
    { name: "MANAGE_EVENTS", bit: BigInt("0x0000000200000000") },
    { name: "MANAGE_THREADS", bit: BigInt("0x0000000400000000") },
    { name: "CREATE_PUBLIC_THREADS", bit: BigInt("0x0000000800000000") },
    { name: "CREATE_PRIVATE_THREADS", bit: BigInt("0x0000001000000000") },
    { name: "USE_EXTERNAL_STICKERS", bit: BigInt("0x0000002000000000") },
    { name: "SEND_MESSAGES_IN_THREADS", bit: BigInt("0x0000004000000000") },
    { name: "USE_EMBEDDED_ACTIVITIES", bit: BigInt("0x0000008000000000") },
    { name: "MODERATE_MEMBERS", bit: BigInt("0x0000010000000000") },
    { name: "VIEW_CREATOR_MONETIZATION_ANALYTICS", bit: BigInt("0x0000020000000000") },
    { name: "USE_SOUNDBOARD", bit: BigInt("0x0000040000000000") },
    { name: "CREATE_GUILD_EXPRESSIONS", bit: BigInt("0x0000080000000000") },
    { name: "CREATE_EVENTS", bit: BigInt("0x0000100000000000") },
    { name: "USE_EXTERNAL_SOUNDS", bit: BigInt("0x0000200000000000") },
    { name: "SEND_VOICE_MESSAGES", bit: BigInt("0x0000400000000000") },
    { name: "SEND_POLLS", bit: BigInt("0x0002000000000000") },
    { name: "USE_EXTERNAL_APPS", bit: BigInt("0x0004000000000000") }
];

export default function hasPermission(permissionNames: PermissionNames[], guildPermissions: bigint): boolean {
    return permissions
        .filter(permission => permissionNames.includes(permission.name))
        .every(permission => (guildPermissions & permission.bit) === permission.bit);
}