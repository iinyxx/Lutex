import { Request, Response } from "express";
import ServersSchema from "@schemas/lutex/server/servers.schema";
import AllPlugins from "@json/plugins.json";
import PluginsSchema from "@schemas/lutex/server/server_plugins.schema";
import getGuildDashboardAccess from "@functions/databases/lutex/permissions/getGuildDashboardAccess";

interface PluginDetails {
  enabled: boolean;
  most_popular: boolean;
  popular: boolean;
}

interface PluginCategory {
  [pluginName: string]: PluginDetails;
}

interface AllPluginsType {
  [category: string]: PluginCategory;
}

export const serverSettingsController = async (req: Request<{ guildId: string }>, res: Response) => {
  try {
    const user = req.session.user;
    if (!user) {
      res.status(401).json({
        errors: "you are not authorized",
      });
      return;
    }
    const { guildId } = req.params;
    const { access } = await getGuildDashboardAccess({
      guildId,
      page: "setup",
      memberId: user?.id,
    });
    if (access === 0) {
      res.status(403).json({
        errors: "you are not allowed",
      });
      return;
    }
    const filteredPlugins = Object.entries(AllPlugins as AllPluginsType).reduce(
      (filteredResult, [category, plugins]) => {
        const enabledPlugins = Object.entries(plugins).reduce(
          (result, [pluginName, pluginDetails]) => {
            if (pluginDetails.enabled) {
              result[pluginName] = pluginDetails;
            }
            return result;
          },
          {} as PluginCategory
        );

        if (Object.keys(enabledPlugins).length > 0) {
          filteredResult[category] = enabledPlugins;
        }

        return filteredResult;
      },
      {} as AllPluginsType
    );

    const enabledPlugins = Object.entries(filteredPlugins).flatMap(
      ([pluginCategory, plugins]) =>
        Object.entries(plugins).map(([pluginName]) => ({
          name: pluginName,
          category: pluginCategory,
        }))
    );

    const serverPlugins = await PluginsSchema.find({
      name: { $in: enabledPlugins.map((p) => p.name) },
      guildId: guildId,
    });

    const pluginsData = Object.entries(filteredPlugins).reduce(
      (result, [category, plugins]) => {
        const categoryPlugins = Object.entries(plugins).reduce(
          (categoryResult, [pluginName, pluginDetails]) => {
            const serverPlugin = serverPlugins.find(
              (sp) => sp.name === pluginName
            );

            categoryResult[pluginName] = {
              enabled: serverPlugin ? serverPlugin.enabled : false,
              most_popular: pluginDetails.most_popular,
              popular: pluginDetails.popular,
            };

            return categoryResult;
          },
          {} as Record<string, PluginDetails>
        );

        if (Object.keys(categoryPlugins).length > 0) {
          result[category] = categoryPlugins;
        }
        return result;
      },
      {} as Record<string, Record<string, PluginDetails>>
    );

    let serverData = await ServersSchema.findOne({ serverId: guildId });
    if (!serverData)
      serverData = await ServersSchema.create({ serverId: guildId });

    const dataToSend = {
      settings: {
        language: serverData?.language || "en",
        prefix: serverData?.prefix || "",
      },
      plugins: pluginsData,
    };

    res.status(200).json({
      ok: true,
      ...dataToSend,
    });
  } catch (error) {
    console.error("Error in serverSettingsController:", error);
    res.status(500).json({
      errors: ["Internal Server Error"],
    });
  }
};
