import { InteractionContextType, SlashCommandBuilder } from "discord.js";
import { replyError, replyInfo } from "../utils/embeds.js";
import { plural, trackLink } from "../utils/format.js";
import { getActivePlayer } from "../utils/voice.js";

export const data = new SlashCommandBuilder()
  .setName("remove")
  .setDescription("Quita una canción de la cola")
  .setContexts(InteractionContextType.Guild)
  .addIntegerOption((o) =>
    o.setName("posicion").setDescription("Número de la canción en /queue").setMinValue(1).setRequired(true),
  );

export async function execute(interaction) {
  const player = await getActivePlayer(interaction);
  if (!player) return;

  const position = interaction.options.getInteger("posicion", true);
  if (position > player.queue.tracks.length) {
    return replyError(interaction, `La cola solo tiene **${plural(player.queue.tracks.length, "canción", "canciones")}**.`);
  }

  const track = player.queue.tracks[position - 1];
  await player.queue.splice(position - 1, 1);
  return replyInfo(interaction, `🗑️ Quitada: ${trackLink(track)}`);
}
