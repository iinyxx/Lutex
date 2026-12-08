import { Request, Response } from 'express';
import { currentUserResponseSchema } from '@lutex/contracts/session';

export const getUser = async (req: Request, res: Response) => {
    try {
        const sessionUser = req.session.user;
        if (!sessionUser?.id) {
            return res.status(401).json(currentUserResponseSchema.parse({ user: null }));
        }

        const { access_token, refresh_token, ...filteredUser } = sessionUser;

        const response = currentUserResponseSchema.parse({
            user: filteredUser,
        });
        return res.status(200).json(response);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ user: null });
    }
};
