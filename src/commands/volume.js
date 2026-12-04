import { InteractionContextType, SlashCommandBuilder } from "discord.js";
import { replyInfo } from "../utils/embeds.js";
import { getActivePlayer } from "../utils/voice.js";

export const data = new SlashCommandBuilder()
  .setName("volume")
  .setDescription("Cambia el volumen (o muestra el actual)")
  .setContexts(InteractionContextType.Guild)
  .addIntegerOption((o) =>
    o.setName("nivel").setDescription("De 1 a 150").setMinValue(1).setMaxValue(150),
  );

export async function execute(interaction) {
  const player = await getActivePlayer(interaction, { needsTrack: false });
  if (!player) return;

  const level = interaction.options.getInteger("nivel");
  if (!level) return replyInfo(interaction, `🔊 Volumen actual: **${player.volume}%**`);

  await player.setVolume(level);
  const icon = level === 0 ? "🔇" : level < 40 ? "🔈" : level < 90 ? "🔉" : "🔊";
  return replyInfo(interaction, `${icon} Volumen en **${level}%**`);
}
