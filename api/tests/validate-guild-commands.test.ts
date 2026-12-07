import { describe, expect, it } from 'bun:test';
import type { Request, Response } from 'express';
import validateGuildCommandsRequest from '../src/middlewares/validateGuildCommandsRequest';
import { parseGuildCommandsPatchRequest } from '../src/middlewares/parseGuildCommandsPatchRequest';

function validate(params: Record<string, string>) {
    let statusCode: number | undefined;
    let responseBody: unknown;
    let nextCalled = false;

    const req = { params } as unknown as Request;
    const res = {
        status(code: number) {
            statusCode = code;
            return this;
        },
        json(body: unknown) {
            responseBody = body;
            return this;
        },
    } as unknown as Response;

    validateGuildCommandsRequest(req, res, () => {
        nextCalled = true;
    });

    return { statusCode, responseBody, nextCalled };
}

describe('validateGuildCommandsRequest', () => {
    it('returns a stable 400 response before the controller for malformed guild IDs', () => {
        expect(validate({ guildId: 'invalid' })).toEqual({
            statusCode: 400,
            responseBody: { ok: false, errors: 'Invalid guild ID' },
            nextCalled: false,
        });
    });

    it('passes valid Discord snowflakes to the controller', () => {
        expect(validate({ guildId: '12345678901234567' })).toEqual({
            statusCode: undefined,
            responseBody: undefined,
            nextCalled: true,
        });
    });
});

describe('parseGuildCommandsPatchRequest', () => {
    it('returns structured validation details and a stable validation code', () => {
        const result = parseGuildCommandsPatchRequest({
            commands: [{ name: 'help', enabled: 'yes' }],
        });

        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.response).toMatchObject({
                ok: false,
                code: 'VALIDATION_ERROR',
                errors: 'bad request',
            });
            expect(result.response.issues?.[0]?.path).toEqual([
                'commands',
                0,
                'shortcuts',
            ]);
        }
    });

    it('keeps existing user-facing limit messages in the error field', () => {
        const result = parseGuildCommandsPatchRequest({
            commands: [{
                name: 'help',
                shortcuts: [],
                enabled: true,
                roles: Array.from({ length: 51 }, () => '12345678901234567'),
                channels: [],
                rolesState: 'enabled',
                channelsState: 'enabled',
                autodelete: false,
                deletetime: false,
                deleteafter: 5,
                cmddeleteafter: 5,
            }],
        });

        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.response.errors).toBe(
                'roles and channels must be less than 50',
            );
            expect(result.response.issues?.[0]?.path).toEqual([
                'commands',
                0,
                'roles',
            ]);
        }
    });
});
