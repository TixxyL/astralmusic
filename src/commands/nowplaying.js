import { InteractionContextType, SlashCommandBuilder } from "discord.js";
import { progressEmbed } from "../utils/player-ui.js";
import { getActivePlayer } from "../utils/voice.js";

export const data = new SlashCommandBuilder()
  .setName("nowplaying")
  .setDescription("Muestra la canción que está sonando y su progreso")
  .setContexts(InteractionContextType.Guild);

export async function execute(interaction) {
  const player = await getActivePlayer(interaction);
  if (!player) return;
  return interaction.reply({ embeds: [progressEmbed(player)] });
}
