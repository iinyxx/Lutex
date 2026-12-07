import {
    apiErrorResponseSchema,
} from "@lutex/contracts/guild-commands";
import type { Request, RequestHandler, Response } from "express";
import type { ZodError, ZodType } from "zod";

export function sendValidationError(res: Response, error: ZodError): void {
    res.status(400).json(
        apiErrorResponseSchema.parse({
            ok: false,
            code: "VALIDATION_ERROR",
            errors: error.issues[0]?.message ?? "Invalid request",
            issues: error.issues.map((issue) => ({
                code: issue.code,
                path: issue.path,
                message: issue.message,
            })),
        }),
    );
}

export function parseRequestData<Schema extends ZodType>(
    schema: Schema,
    body: unknown,
    res: Response,
): Schema["_output"] | undefined {
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
        sendValidationError(res, parsed.error);
        return undefined;
    }
    return parsed.data;
}

export function validateParams<Schema extends ZodType>(schema: Schema): RequestHandler {
    return (req, res, next) => {
        const parsed = schema.safeParse(req.params);
        if (!parsed.success) {
            sendValidationError(res, parsed.error);
            return;
        }

        req.params = parsed.data as Request["params"];
        next();
    };
}
