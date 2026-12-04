import { InteractionContextType, SlashCommandBuilder } from "discord.js";
import { replyInfo } from "../utils/embeds.js";
import { getActivePlayer } from "../utils/voice.js";

export const data = new SlashCommandBuilder()
  .setName("pause")
  .setDescription("Pausa la música (o la reanuda si ya está en pausa)")
  .setContexts(InteractionContextType.Guild);

export async function execute(interaction) {
  const player = await getActivePlayer(interaction);
  if (!player) return;

  if (player.paused) {
    await player.resume();
    return replyInfo(interaction, "▶️ Música reanudada.");
  }
  await player.pause();
  return replyInfo(interaction, "⏸️ Música en pausa. Usa `/resume` o `/pause` otra vez para seguir.");
}
