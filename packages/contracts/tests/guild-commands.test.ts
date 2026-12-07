import { describe, expect, it } from 'bun:test';
import {
    guildCommandsRequestSchema,
    guildCommandsPatchRequestSchema,
    guildCommandsPatchResponseSchema,
    guildCommandsResponseSchema,
} from '../src/guild-commands';

const commandSettings = {
    shortcuts: ['commands'],
    enabled: true,
    name: 'help',
    roles: ['12345678901234567'],
    channels: [],
    rolesState: 'enabled',
    channelsState: 'disabled',
    autodelete: false,
    deletetime: false,
    deleteafter: 5,
    cmddeleteafter: 5,
};
const command = {
    ...commandSettings,
    description: 'Show command help',
    category: 'General',
};

describe('guild commands contract', () => {
    it('accepts a Discord guild request and rejects malformed IDs', () => {
        expect(guildCommandsRequestSchema.parse({ guildId: '12345678901234567' })).toEqual({
            guildId: '12345678901234567',
        });
        expect(() => guildCommandsRequestSchema.parse({ guildId: 'not-a-guild-id' })).toThrow();
    });

    it('parses the current response and tolerates additive response fields', () => {
        const result = guildCommandsResponseSchema.parse({
            ok: true,
            commands: [command],
            revision: 2,
        });

        expect(result.commands[0]).toEqual(command);
        expect(result).not.toHaveProperty('revision');
    });

    it('rejects malformed command data instead of silently accepting it', () => {
        expect(() =>
            guildCommandsResponseSchema.parse({
                ok: true,
                commands: [{ ...command, channels: ['bad-channel-id'] }],
            }),
        ).toThrow();
    });

    it('parses the settings-only PATCH body and strips read-only command metadata', () => {
        const result = guildCommandsPatchRequestSchema.parse({
            commands: [command],
        });

        expect(result.commands[0]).toEqual(commandSettings);
        expect(result.commands[0]).not.toHaveProperty('description');
        expect(guildCommandsPatchResponseSchema.parse({ ok: true })).toEqual({
            ok: true,
        });
    });

    it('rejects malformed PATCH fields with paths and existing semantic messages', () => {
        const malformed = guildCommandsPatchRequestSchema.safeParse({
            commands: [{ ...commandSettings, enabled: 'yes' }],
        });
        expect(malformed.success).toBe(false);
        if (!malformed.success) {
            expect(malformed.error.issues[0]?.path).toEqual([
                'commands',
                0,
                'enabled',
            ]);
        }

        const tooManyRoles = guildCommandsPatchRequestSchema.safeParse({
            commands: [{
                ...commandSettings,
                roles: Array.from({ length: 51 }, () => '12345678901234567'),
            }],
        });
        expect(tooManyRoles.success).toBe(false);
        if (!tooManyRoles.success) {
            expect(tooManyRoles.error.issues[0]?.message).toBe(
                'roles and channels must be less than 50',
            );
        }

        const duplicateShortcuts = guildCommandsPatchRequestSchema.safeParse({
            commands: [
                commandSettings,
                { ...commandSettings, name: 'about', shortcuts: ['commands'] },
            ],
        });
        expect(duplicateShortcuts.success).toBe(false);
        if (!duplicateShortcuts.success) {
            expect(duplicateShortcuts.error.issues[0]?.message).toBe(
                'duplicated shortcut found',
            );
        }
    });
});
