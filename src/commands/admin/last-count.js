import path from "node:path";
import { SlashCommandBuilder, PermissionFlagsBits, InteractionContextType } from "discord.js";
import { QuickDB } from "quick.db";
import translations from "../../../locales/commands/translations.js";
import getChannelPermissionWarning from "../../service/channelPermissions.js";

// ========================= //
// = Copyright (c) NullDev = //
// ========================= //

const db = new QuickDB({
    filePath: path.resolve("./data/guild_data.sqlite"),
});

const commandName = import.meta.url.split("/").pop()?.split(".").shift() ?? "";

export default {
    data: new SlashCommandBuilder()
        .setName(commandName)
        .setDescription(translations.last_count.desc)
        .setDescriptionLocalizations(translations.last_count.translations)
        .setContexts([InteractionContextType.Guild])
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    /**
     * @param {import("discord.js").ChatInputCommandInteraction} interaction
     */
    async execute(interaction){
        const lastCount = await db.get(`guild-${interaction.guildId}.count`) || "0";

        await interaction.reply({
            content: String(lastCount),
            ephemeral: false,
        });

        const warning = await getChannelPermissionWarning(
            interaction.guild,
            await db.get(`guild-${interaction.guildId}.channel`),
        );
        if (warning) await interaction.followUp({ content: warning, ephemeral: true });
    },
};
