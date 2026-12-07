import { ButtonInteraction } from "discord.js";
import AvailableLanguages from "./AvailableLanguages";

export default interface GlobalButtons {
    client: any;
    interaction: ButtonInteraction;
    language: AvailableLanguages;
}