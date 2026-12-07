import { authUser } from '@controllers/auth/callback/authUser';
import { Router } from 'express';

const router = Router();

router.get('/callback', authUser);


export default router;
