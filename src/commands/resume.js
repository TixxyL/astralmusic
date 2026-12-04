import { InteractionContextType, SlashCommandBuilder } from "discord.js";
import { replyError, replyInfo } from "../utils/embeds.js";
import { getActivePlayer } from "../utils/voice.js";

export const data = new SlashCommandBuilder()
  .setName("resume")
  .setDescription("Reanuda la música pausada")
  .setContexts(InteractionContextType.Guild);

export async function execute(interaction) {
  const player = await getActivePlayer(interaction);
  if (!player) return;

  if (!player.paused) return replyError(interaction, "La música no está en pausa.");
  await player.resume();
  return replyInfo(interaction, "▶️ Música reanudada.");
}
