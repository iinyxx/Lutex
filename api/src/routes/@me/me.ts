import { Router } from "express";
import { getUser } from "@controllers/@me/me";
import { userGuilds } from "@controllers/@me/guilds";
import { userSettingsController } from "@controllers/@me/settings/settings.controller";
import { userSettingsUpdateController } from "@controllers/@me/settings/settings_update.controller";

const router = Router();

router.get("/", getUser);
router.get("/guilds", userGuilds);
router.get("/settings", userSettingsController);
router.post("/settings", userSettingsUpdateController);

export default router;
