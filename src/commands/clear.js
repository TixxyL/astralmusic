import { InteractionContextType, SlashCommandBuilder } from "discord.js";
import { replyError, replyInfo } from "../utils/embeds.js";
import { plural } from "../utils/format.js";
import { getActivePlayer } from "../utils/voice.js";

export const data = new SlashCommandBuilder()
  .setName("clear")
  .setDescription("Vacía la cola (la canción actual sigue sonando)")
  .setContexts(InteractionContextType.Guild);

export async function execute(interaction) {
  const player = await getActivePlayer(interaction);
  if (!player) return;

  const amount = player.queue.tracks.length;
  if (!amount) return replyError(interaction, "La cola ya está vacía.");
  await player.queue.splice(0, amount);
  return replyInfo(interaction, `🧹 Quité **${plural(amount, "canción", "canciones")}** de la cola.`);
}
