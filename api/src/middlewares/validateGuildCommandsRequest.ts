import {
    apiErrorResponseSchema,
    guildCommandsRequestSchema,
} from '@lutex/contracts/guild-commands';
import { RequestHandler } from 'express';

const validateGuildCommandsRequest: RequestHandler = (req, res, next) => {
    const parsed = guildCommandsRequestSchema.safeParse(req.params);
    if (!parsed.success) {
        res.status(400).json(
            apiErrorResponseSchema.parse({ ok: false, errors: 'Invalid guild ID' }),
        );
        return;
    }

    next();
};

export default validateGuildCommandsRequest;
