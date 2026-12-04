import { EmbedBuilder, MessageFlags } from "discord.js";
import { config } from "../config.js";

export function baseEmbed() {
  return new EmbedBuilder().setColor(config.embedColor);
}

export function infoEmbed(description) {
  return baseEmbed().setDescription(description);
}

export function errorEmbed(description) {
  return new EmbedBuilder().setColor(0xed4245).setDescription(`❌ ${description}`);
}

/** Responde (o edita si ya se respondió) con un error que solo ve quien usó el comando */
export async function replyError(interaction, description) {
  const payload = { embeds: [errorEmbed(description)] };
  if (interaction.deferred || interaction.replied) {
    return interaction.editReply(payload).catch(() => {});
  }
  return interaction.reply({ ...payload, flags: MessageFlags.Ephemeral }).catch(() => {});
}

export async function replyInfo(interaction, description, { ephemeral = false } = {}) {
  const payload = { embeds: [infoEmbed(description)] };
  if (interaction.deferred || interaction.replied) {
    return interaction.editReply(payload).catch(() => {});
  }
  return interaction
    .reply(ephemeral ? { ...payload, flags: MessageFlags.Ephemeral } : payload)
    .catch(() => {});
}
