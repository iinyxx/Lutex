import { Router } from "express";
import { getUser } from "@controllers/@me/me";
import { userGuilds } from "@controllers/@me/guilds";

const router = Router();

router.get("/", getUser);
router.get("/guilds", userGuilds);

export default router;
