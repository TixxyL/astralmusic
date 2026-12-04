import { InteractionContextType, SlashCommandBuilder } from "discord.js";
import { replyInfo } from "../utils/embeds.js";
import { getActivePlayer } from "../utils/voice.js";

export const data = new SlashCommandBuilder()
  .setName("stop")
  .setDescription("Detiene la música, vacía la cola y saca al bot del canal")
  .setContexts(InteractionContextType.Guild);

export async function execute(interaction) {
  const player = await getActivePlayer(interaction, { needsTrack: false });
  if (!player) return;

  player.setData("silentDestroy", true); // ya respondemos aquí, no hace falta otro aviso
  await player.destroy(`Detenido por ${interaction.user.username}`);
  return replyInfo(interaction, "⏹️ Música detenida. ¡Nos vemos!");
}
