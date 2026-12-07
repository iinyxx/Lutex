import { createCommandContext } from "@classes/commands/commandContext";
import type { BotRuntime } from "@classes/custom/botRuntime";
import config from "@config";
import getCommandByName from "@functions/interactions/InteractionCommand";
import ms from "@functions/javascript/time_functions/ms";
import translate, {
  TranslationKey,
} from "@functions/javascript/translations/translate";
import AvailableLanguages from "@interfaces/AvailableLanguages";
import globalEventsConfig from "@interfaces/globalEvents";
import ServerCommandsModel from "@schemas/lutex/server/server_commands.schema";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import ServersSchema, {
  IServerInformation,
} from "@schemas/lutex/server/servers.schema";
import {
  Interaction,
  CommandInteraction,
  GuildMember,
  MessageFlags,
} from "discord.js";

interface Command {
  permissions?: bigint[];
}

export default {
  event: "interactionCreate",
  run: async (runtime: BotRuntime, interaction: Interaction) => {
    const { member } = interaction;

    let language: AvailableLanguages = "en";
  const command = getCommandByName(runtime, interaction);

  const allowedInDms =
    (command?.allowInDms && command?.allowInDms === true) ?? false;
  if (!allowedInDms) {
    if (!member || !(member instanceof GuildMember))
      return (interaction as CommandInteraction).reply({
        content:
          `> ` +
          translate({
            to: "en",
            key: "interactionCreate.errors.not_in_server",
          }),
        flags: MessageFlags.Ephemeral,
      });
    if (!interaction.guild?.available && interaction.isCommand())
      return runtime.services.replies.reply(interaction, {
        content:
          "⚠️ I couldn't load server data. Try again later or in another server.",
        ephemeral: true,
      });
    let server: IServerInformation | null = await ServersSchema.findOne({
      serverId: interaction.guild?.id,
    });
    try {
      if (!server)
        server = await ServersSchema.create({ serverId: interaction.guild.id });
    } catch {}
    language = (server?.language as AvailableLanguages) || "en";
  }

  if (!command) {
    return (interaction as CommandInteraction).reply({
      content:
        `> ` +
        translate({
          to: language,
          key: "interactionCreate.errors.command_not_found",
        }),
      flags: MessageFlags.Ephemeral,
    });
  }

  if (command.plugin && !allowedInDms) {
    let plugin = await PluginsSchema.findOne({
      enabled: true,
      name: command.plugin,
      guildId: interaction.guild.id,
    });
    if (!plugin) {
      if (interaction.isRepliable())
        return interaction.reply({
          content:
            `> ` +
            translate({
              to: language as AvailableLanguages,
              key: "interactionCreate.errors.plugin_not_enabled",
            })
              .split("{link}")
              .join(
                `[${translate({ to: language, key: "utilities.link" })}](<${
                  config.utilities.website
                }/${language}/dashboard/${interaction.guild.id}>)`
              ),
          flags: MessageFlags.Ephemeral,
        });
      return;
    }
  }

  const cmdName = interaction.isCommand() ? command.config.name : command.id;
  const commandTime = command?.cooldown ? ms(command.cooldown) : 0;
  const userTimeout = runtime.services.timeouts.checkUser(
    interaction.user.id,
    cmdName
  );
  if (userTimeout.existed) {
    const timeDifference =
      commandTime - (Date.now() - (userTimeout.user?.lastTime || Date.now()));
    const timeNeeds = Math.floor((Date.now() + timeDifference) / 1000);
    if (timeDifference > 0) {
      runtime.services.timeouts.markAsWarned(interaction.user.id, cmdName);
      if (interaction.isRepliable())
        interaction.reply({
          content:
            `> ` +
            translate({ to: language, key: "utilities.timeoutMessages" }) +
            ` <t:${timeNeeds}:R>`,
          flags: MessageFlags.Ephemeral,
        });
      return;
    } else runtime.services.timeouts.removeWarn(interaction.user.id, cmdName);
  }

  if (interaction.isCommand()) {
    try {
      let deleteAfter = null;
      if (!allowedInDms) {
        const serverCommand = await ServerCommandsModel.findOne({
          guildId: interaction.guild.id,
          name: cmdName,
        });
        const {
          channels = [],
          channelsState = "disabled",
          roles = [],
          rolesState = "disabled",
        } = serverCommand || {};
        if (serverCommand && serverCommand?.enabled === false) {
          return interaction.reply({
            content:
              `> ` +
              translate({
                to: language,
                key: "interactionCreate.errors.command_disabled",
              }),
            flags: MessageFlags.Ephemeral,
          });
        }

        const commandPerms = command as Command;

        const isOwner = interaction.guild.ownerId === interaction.user.id;
        const currentChannelId = interaction.channel?.id;

        const memberRoles = (member as GuildMember).roles.cache;
        const commandPermissions = commandPerms.permissions ?? [];
        const hasPermission =
          (member as GuildMember).permissions.has(commandPermissions) ?? false;

        if (channels.length > 0 && !isOwner) {
          let isAllowed = false;
          let errorKey: TranslationKey =
            "interactionCreate.errors.command_disabled";

          if (channelsState === "enabled") {
            isAllowed = !channels.includes(currentChannelId);
            errorKey = "interactionCreate.errors.disabled_channel";
          } else {
            isAllowed = channels.includes(currentChannelId);
            errorKey = "interactionCreate.errors.not_enabled_channel";
          }

          if (!isAllowed) {
            return interaction.reply({
              content: `> ${translate({ to: language, key: errorKey })}`,
              flags: MessageFlags.Ephemeral,
            });
          }
        }

        if (roles.length > 0 && !isOwner) {
          let isAllowed = true;
          let errorKey: TranslationKey =
            "interactionCreate.errors.no_permission";

          const hasRoles = serverCommand.roles.some((role: string) =>
            memberRoles.has(role)
          );
          if (rolesState === "enabled") {
            if (hasRoles) {
              isAllowed = false;
              errorKey = "interactionCreate.errors.has_disabled_role";
            } else {
              isAllowed = hasPermission;
            }
          } else {
            if (!hasRoles) {
              isAllowed = hasPermission;
              errorKey = "interactionCreate.errors.no_permission";
            }
          }

          if (!isAllowed) {
            return interaction.reply({
              content: `> ${translate({ to: language, key: errorKey })}`,
              flags: MessageFlags.Ephemeral,
            });
          }
        } else if (!isOwner && roles.length >= 0 && !hasPermission)
          return interaction.reply({
            content: `> ${translate({
              to: language,
              key: "interactionCreate.errors.no_permission",
            })}`,
            flags: MessageFlags.Ephemeral,
          });
        deleteAfter =
          serverCommand && serverCommand.deletetime
            ? Math.min(Math.max(serverCommand.deleteafter ?? 0, 0), 60)
            : null;
      }

      await interaction.deferReply({
        flags: command.ephemeralReply ? MessageFlags.Ephemeral : undefined,
      });

      const invocation = interaction.isChatInputCommand()
        ? createCommandContext(command, interaction, runtime, language, deleteAfter)
        : { interaction, client: runtime.discord, language, deleteAfter };
      command.run(invocation);
      return runtime.services.timeouts.updateDate(
        interaction?.user?.id,
        command?.config?.name
      );
    } catch (err) {
      console.log(err);
    }
  } else if (interaction.isButton() || interaction.isStringSelectMenu()) {
    command.run({ interaction, client: runtime.discord, language });
    return runtime.services.timeouts.updateDate(interaction?.user?.id, command.id);
  }
  },
} as globalEventsConfig;
