import config from "@config";
import { BotRpcClient } from "@lutex/rpc/client";

const target =
    config.containerized || config.mode === "production"
        ? "bot-container:50051"
        : "127.0.0.1:50051";

const botRpcClient = new BotRpcClient(target, config.bot.token);

export default botRpcClient;
