import {  StringSelectMenuInteraction } from "discord.js";
import AvailableLanguages from "./AvailableLanguages";

export default interface GlobalDropdown {
    client: any;
    interaction: StringSelectMenuInteraction;
    language: AvailableLanguages;
}