import { PermissionFlagsBits } from "discord.js";
import __ from "./i18n.js";

// ========================= //
// = Copyright (c) NullDev = //
// ========================= //

const requiredPermissions = {
    "View Channel": PermissionFlagsBits.ViewChannel,
    "Send Messages": PermissionFlagsBits.SendMessages,
    "Read Message History": PermissionFlagsBits.ReadMessageHistory,
    "Add Reactions": PermissionFlagsBits.AddReactions,
    "Manage Messages": PermissionFlagsBits.ManageMessages,
};

/**
 * Get a warning if the bot can't access the counting channel or is missing permissions in it
 *
 * @param {import("discord.js").Guild | null} guild
 * @param {String | null | undefined} channelId
 * @return {Promise<String | null>}
 */
const getChannelPermissionWarning = async function(guild, channelId){
    if (!guild || !channelId) return null;

    const noAccess = await __("errors.channel_no_access", `<#${channelId}>`)(guild.id);

    const channel = guild.channels.cache.get(channelId)
        ?? await guild.channels.fetch(channelId).catch(() => null);
    if (!channel) return noAccess;

    const me = guild.members.me ?? await guild.members.fetchMe().catch(() => null);
    if (!me) return null;

    const permissions = channel.permissionsFor(me);
    if (!permissions?.has(PermissionFlagsBits.ViewChannel)) return noAccess;

    const missing = Object.entries(requiredPermissions)
        .filter(([, flag]) => !permissions.has(flag))
        .map(([name]) => `\`${name}\``);
    if (!missing.length) return null;

    return await __("errors.channel_missing_perms", `<#${channelId}>`, missing.join(", "))(guild.id);
};

export default getChannelPermissionWarning;
