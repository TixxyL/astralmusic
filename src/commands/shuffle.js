import { InteractionContextType, SlashCommandBuilder } from "discord.js";
import { replyError, replyInfo } from "../utils/embeds.js";
import { getActivePlayer } from "../utils/voice.js";

export const data = new SlashCommandBuilder()
  .setName("shuffle")
  .setDescription("Revuelve el orden de la cola")
  .setContexts(InteractionContextType.Guild);

export async function execute(interaction) {
  const player = await getActivePlayer(interaction);
  if (!player) return;

  if (player.queue.tracks.length < 2) return replyError(interaction, "Necesito al menos 2 canciones en la cola.");
  await player.queue.shuffle();
  return replyInfo(interaction, `🔀 Revolví **${player.queue.tracks.length}** canciones.`);
}
