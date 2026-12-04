import { InteractionContextType, SlashCommandBuilder } from "discord.js";
import { replyInfo } from "../utils/embeds.js";
import { LOOP_LABELS, nextLoopMode } from "../utils/player-ui.js";
import { getActivePlayer } from "../utils/voice.js";

export const data = new SlashCommandBuilder()
  .setName("loop")
  .setDescription("Repetir la canción o la cola")
  .setContexts(InteractionContextType.Guild)
  .addStringOption((o) =>
    o
      .setName("modo")
      .setDescription("Si no eliges, cambia al siguiente modo")
      .addChoices(
        { name: "Desactivado", value: "off" },
        { name: "Canción actual", value: "track" },
        { name: "Toda la cola", value: "queue" },
      ),
  );

export async function execute(interaction) {
  const player = await getActivePlayer(interaction);
  if (!player) return;

  const mode = interaction.options.getString("modo") ?? nextLoopMode(player.repeatMode);
  await player.setRepeatMode(mode);
  return replyInfo(interaction, `🔁 Repetir: **${LOOP_LABELS[mode]}**`);
}
