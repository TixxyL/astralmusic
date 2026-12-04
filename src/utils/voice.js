import { PermissionFlagsBits } from "discord.js";
import { otherBotInChannel } from "../bots.js";
import { replyError } from "./embeds.js";

/**
 * Revisa que el usuario esté en un canal de voz y, si el bot ya está en uno,
 * que sea el mismo. Devuelve el texto del error o null si todo bien.
 */
export function voiceProblem(interaction, player) {
  const userChannelId = interaction.member?.voice?.channelId;
  if (!userChannelId) return "Tienes que estar en un canal de voz.";

  const botChannelId = player?.voiceChannelId ?? interaction.guild.members.me?.voice?.channelId;
  if (botChannelId && botChannelId !== userChannelId) {
    return `Tienes que estar en <#${botChannelId}> para controlar la música.`;
  }
  return null;
}

/** Revisa que el bot pueda entrar y hablar en el canal del usuario */
export function permissionProblem(interaction) {
  const channel = interaction.member.voice.channel;
  const me = interaction.guild.members.me;
  const perms = channel.permissionsFor(me);
  if (!perms?.has(PermissionFlagsBits.ViewChannel) || !perms.has(PermissionFlagsBits.Connect)) {
    return `No tengo permiso para entrar a <#${channel.id}>.`;
  }
  if (!perms.has(PermissionFlagsBits.Speak)) return `No tengo permiso para hablar en <#${channel.id}>.`;
  if (channel.full && !perms.has(PermissionFlagsBits.MoveMembers)) {
    return `<#${channel.id}> está lleno.`;
  }
  return null;
}

/**
 * Para comandos que necesitan música sonando (skip, pause, queue...).
 * Si algo falla, responde el error y devuelve null.
 */
export async function getActivePlayer(interaction, { needsTrack = true } = {}) {
  const player = interaction.client.lavalink.getPlayer(interaction.guildId);
  const userChannelId = interaction.member?.voice?.channelId;

  // Si en tu canal está OTRO de los bots de música, avisamos que uses sus comandos
  if (userChannelId && player?.voiceChannelId !== userChannelId) {
    const sibling = otherBotInChannel(interaction.client, interaction.guildId, userChannelId);
    if (sibling) {
      await replyError(interaction, `En tu canal está <@${sibling.user.id}>. Usa sus comandos (elige su nombre en la lista).`);
      return null;
    }
  }

  if (!player) {
    await replyError(interaction, "No estoy reproduciendo nada ahora mismo.");
    return null;
  }
  const problem = voiceProblem(interaction, player);
  if (problem) {
    await replyError(interaction, problem);
    return null;
  }
  if (needsTrack && !player.queue.current) {
    await replyError(interaction, "No hay ninguna canción sonando.");
    return null;
  }
  return player;
}
