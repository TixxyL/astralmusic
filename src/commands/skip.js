import { InteractionContextType, SlashCommandBuilder } from "discord.js";
import { replyError, replyInfo } from "../utils/embeds.js";
import { plural, trackLink } from "../utils/format.js";
import { getActivePlayer } from "../utils/voice.js";

export const data = new SlashCommandBuilder()
  .setName("skip")
  .setDescription("Salta la canción actual")
  .setContexts(InteractionContextType.Guild)
  .addIntegerOption((o) =>
    o.setName("hasta").setDescription("Saltar directo a esta posición de la cola").setMinValue(1),
  );

export async function execute(interaction) {
  const player = await getActivePlayer(interaction);
  if (!player) return;

  const skipped = player.queue.current;
  const to = interaction.options.getInteger("hasta");

  if (to) {
    if (to > player.queue.tracks.length) {
      return replyError(interaction, `La cola solo tiene **${plural(player.queue.tracks.length, "canción", "canciones")}**.`);
    }
    const target = player.queue.tracks[to - 1];
    await player.skip(to);
    return replyInfo(interaction, `⏭️ Saltando a ${trackLink(target)}`);
  }

  const wasLast = player.queue.tracks.length === 0;
  await player.skip(0, false); // false = no tirar error si la cola está vacía
  const extra = wasLast ? "\nEra la última canción de la cola." : "";
  return replyInfo(interaction, `⏭️ Saltada: ${trackLink(skipped)}${extra}`);
}
