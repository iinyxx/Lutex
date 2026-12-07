import { AntiRaidGetController } from '@controllers/guild/database/anti-raid/anti-raid.get.controller';
import { AntiRaidPatchController } from '@controllers/guild/database/anti-raid/anti-raid.patch.controller';
import { auditLogsGetController } from '@controllers/guild/database/audit-logs/audit-logs.get.controller';
import { auditLogsPatchController } from '@controllers/guild/database/audit-logs/audit-logs.patch.controller';
import { autoResponderGetController } from '@controllers/guild/database/auto-responder/auto-responder.get.controller';
import { autoResponerPatchController } from '@controllers/guild/database/auto-responder/auto-responder.patch.controller';
import { autoRolesGetController } from '@controllers/guild/database/auto-roles/auto-roles.get.controller';
import { autoRolesPatchController } from '@controllers/guild/database/auto-roles/auto-roles.patch.controller';
import { autoModGetController } from '@controllers/guild/database/automod/automod.get.controller';
import { autoModPatchController } from '@controllers/guild/database/automod/automod.patch.controller';
import { commandsGetController } from '@controllers/guild/database/commands/commands_get.controller';
import { commandsPatchController } from '@controllers/guild/database/commands/commands_patch.controller';
import validateGuildCommandsRequest from '@middlewares/validateGuildCommandsRequest';
import { dashboardPermissionsGetController } from '@controllers/guild/database/dashboard-permissions/dash-perms.get.controller';
import { dashboardPermissionsPatchController } from '@controllers/guild/database/dashboard-permissions/dash-perms.patch.controller';
import { EmbedDeleteController } from '@controllers/guild/database/embeds/embeds.delete.controller';
import { EmbedGetController } from '@controllers/guild/database/embeds/embeds.get.controller';
import { EmbedPatchController } from '@controllers/guild/database/embeds/embeds.patch.controller';
import { LevelingGetController } from '@controllers/guild/database/leveling/leveling.get.controller';
import { LevelingPatchController } from '@controllers/guild/database/leveling/leveling.patch.controller';
import { ProtectionGetController } from '@controllers/guild/database/protection/protection.get.controller';
import { ProtectionPatchController } from '@controllers/guild/database/protection/protection.patch.controller';
import { serverSettingsController } from '@controllers/guild/database/settings/settings.controller';
import { serverSettingsUpdateController } from '@controllers/guild/database/settings/settings_update.controller';
import { welcomerGetController } from '@controllers/guild/database/welcomer/welcomer.get.controller';
import { WelcomerPatchController } from '@controllers/guild/database/welcomer/welcomer.patch.controller';
import { guildUpdatesController } from '@controllers/guild/guildUpdates.controller';
import { Router } from 'express';
import {
    guildAndEmbedParamsSchema,
    guildIdParamsSchema,
} from '../../validation/requestSchemas';
import { validateParams } from '../../validation/requestValidation';

const router = Router();
const validateGuildParams = validateParams(guildIdParamsSchema);

router.get('/:guildId/events', validateGuildParams, guildUpdatesController)

router.get(`/:guildId/settings`, validateGuildParams, serverSettingsController)

router.patch(`/:guildId/settings`, validateGuildParams, serverSettingsUpdateController)

router.get(`/:guildId/commands`, validateGuildCommandsRequest, commandsGetController)
router.patch(`/:guildId/commands`, validateGuildParams, commandsPatchController)

router.get(`/:guildId/dashboard-permissions`, validateGuildParams, dashboardPermissionsGetController)
router.patch(`/:guildId/dashboard-permissions`, validateGuildParams, dashboardPermissionsPatchController)

router.get(`/:guildId/auto-role`, validateGuildParams, autoRolesGetController)
router.patch(`/:guildId/auto-role`, validateGuildParams, autoRolesPatchController)

router.get(`/:guildId/auto-responder`, validateGuildParams, autoResponderGetController)
router.patch(`/:guildId/auto-responder`, validateGuildParams, autoResponerPatchController)

router.get(`/:guildId/embeds`, validateGuildParams, EmbedGetController)
router.patch(`/:guildId/embeds`, validateGuildParams, EmbedPatchController)
router.delete(`/:guildId/embeds/:id`, validateParams(guildAndEmbedParamsSchema), EmbedDeleteController)

router.get(`/:guildId/audit-logs`, validateGuildParams, auditLogsGetController)
router.patch(`/:guildId/audit-logs`, validateGuildParams, auditLogsPatchController)

router.get(`/:guildId/protection`, validateGuildParams, ProtectionGetController)
router.patch(`/:guildId/protection`, validateGuildParams, ProtectionPatchController)

router.get(`/:guildId/anti-raid`, validateGuildParams, AntiRaidGetController)
router.patch(`/:guildId/anti-raid`, validateGuildParams, AntiRaidPatchController)

router.get("/:guildId/leveling", validateGuildParams, LevelingGetController)
router.patch("/:guildId/leveling", validateGuildParams, LevelingPatchController)

router.get("/:guildId/automod", validateGuildParams, autoModGetController)
router.patch("/:guildId/automod", validateGuildParams, autoModPatchController)

router.get("/:guildId/welcomer", validateGuildParams, welcomerGetController)
router.patch("/:guildId/welcomer", validateGuildParams, WelcomerPatchController)


export default router;
