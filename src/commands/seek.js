import { InteractionContextType, SlashCommandBuilder } from "discord.js";
import { replyError, replyInfo } from "../utils/embeds.js";
import { formatDuration, parseTime } from "../utils/format.js";
import { getActivePlayer } from "../utils/voice.js";

export const data = new SlashCommandBuilder()
  .setName("seek")
  .setDescription("Adelanta o regresa la canción a un minuto exacto")
  .setContexts(InteractionContextType.Guild)
  .addStringOption((o) => o.setName("tiempo").setDescription("Ej: 1:30, 2:05:10 o 90 (segundos)").setRequired(true));

export async function execute(interaction) {
  const player = await getActivePlayer(interaction);
  if (!player) return;

  const track = player.queue.current;
  if (!track.info.isSeekable || track.info.isStream) {
    return replyError(interaction, "Esta canción no se puede adelantar.");
  }

  const ms = parseTime(interaction.options.getString("tiempo", true));
  if (ms === null) return replyError(interaction, "Formato inválido. Usa algo como `1:30` o `90`.");
  if (ms >= track.info.duration) {
    return replyError(interaction, `La canción solo dura \`${formatDuration(track.info.duration)}\`.`);
  }

  await player.seek(ms);
  return replyInfo(interaction, `⏩ Movida a \`${formatDuration(ms)}\``);
}
