import { PermissionsBitField } from "discord.js";

const getPermissionNames = (bitmask: number) => {
    return new PermissionsBitField(BigInt(bitmask)).toArray().join(" ") ?? "";
};

export default getPermissionNames;
